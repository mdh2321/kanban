import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cronJobs } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { validateApiKey } from "@/lib/api-auth";

const VALID_STATUSES = ["active", "paused"];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = validateApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  const jobId = parseInt(id, 10);
  if (isNaN(jobId)) {
    return NextResponse.json({ error: "Invalid cron job ID" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { name, description, schedule, status, last_run, next_run } = body as {
    name?: string;
    description?: string;
    schedule?: string;
    status?: string;
    last_run?: string | null;
    next_run?: string | null;
  };

  if (status && !VALID_STATUSES.includes(status)) {
    return NextResponse.json(
      { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}` },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = { updated_at: sql`CURRENT_TIMESTAMP` };
  if (name !== undefined) updates.name = name.trim();
  if (description !== undefined) updates.description = description?.trim() || null;
  if (schedule !== undefined) updates.schedule = schedule.trim();
  if (status !== undefined) updates.status = status;
  if (last_run !== undefined) updates.last_run = last_run;
  if (next_run !== undefined) updates.next_run = next_run;

  const result = await db.update(cronJobs).set(updates).where(eq(cronJobs.id, jobId)).returning();

  if (result.length === 0) {
    return NextResponse.json({ error: "Cron job not found" }, { status: 404 });
  }

  return NextResponse.json(result[0]);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = validateApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  const jobId = parseInt(id, 10);
  if (isNaN(jobId)) {
    return NextResponse.json({ error: "Invalid cron job ID" }, { status: 400 });
  }

  const result = await db.delete(cronJobs).where(eq(cronJobs.id, jobId)).returning();

  if (result.length === 0) {
    return NextResponse.json({ error: "Cron job not found" }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, id: jobId });
}
