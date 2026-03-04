import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cronJobs } from "@/db/schema";
import { desc } from "drizzle-orm";
import { validateApiKey } from "@/lib/api-auth";

const VALID_STATUSES = ["active", "paused"];

export async function GET(request: NextRequest) {
  const authError = validateApiKey(request);
  if (authError) return authError;

  const results = await db.select().from(cronJobs).orderBy(desc(cronJobs.updated_at));
  return NextResponse.json(results);
}

export async function POST(request: NextRequest) {
  const authError = validateApiKey(request);
  if (authError) return authError;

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
    last_run?: string;
    next_run?: string;
  };

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }

  if (!schedule || typeof schedule !== "string" || schedule.trim().length === 0) {
    return NextResponse.json({ error: "schedule is required" }, { status: 400 });
  }

  if (status && !VALID_STATUSES.includes(status)) {
    return NextResponse.json(
      { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}` },
      { status: 400 }
    );
  }

  const result = await db.insert(cronJobs).values({
    name: name.trim(),
    description: description?.trim() || null,
    schedule: schedule.trim(),
    status: (status as "active" | "paused") || "active",
    last_run: last_run || null,
    next_run: next_run || null,
  }).returning();

  return NextResponse.json(result[0], { status: 201 });
}
