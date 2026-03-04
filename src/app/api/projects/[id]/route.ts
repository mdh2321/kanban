import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { validateApiKey } from "@/lib/api-auth";

const VALID_STATUSES = ["active", "paused", "completed"];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = validateApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  const projId = parseInt(id, 10);
  if (isNaN(projId)) {
    return NextResponse.json({ error: "Invalid project ID" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { name, description, status } = body as {
    name?: string;
    description?: string;
    status?: string;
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
  if (status !== undefined) updates.status = status;

  const result = await db.update(projects).set(updates).where(eq(projects.id, projId)).returning();

  if (result.length === 0) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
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
  const projId = parseInt(id, 10);
  if (isNaN(projId)) {
    return NextResponse.json({ error: "Invalid project ID" }, { status: 400 });
  }

  const result = await db.delete(projects).where(eq(projects.id, projId)).returning();

  if (result.length === 0) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, id: projId });
}
