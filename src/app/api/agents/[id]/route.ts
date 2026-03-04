import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { agents } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { validateApiKey } from "@/lib/api-auth";

const VALID_STATUSES = ["active", "inactive"];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = validateApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  const agentId = parseInt(id, 10);
  if (isNaN(agentId)) {
    return NextResponse.json({ error: "Invalid agent ID" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { name, role, status, parent_id } = body as {
    name?: string;
    role?: string;
    status?: string;
    parent_id?: number | null;
  };

  if (status && !VALID_STATUSES.includes(status)) {
    return NextResponse.json(
      { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}` },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = { updated_at: sql`CURRENT_TIMESTAMP` };
  if (name !== undefined) updates.name = name.trim();
  if (role !== undefined) updates.role = role?.trim() || null;
  if (status !== undefined) updates.status = status;
  if (parent_id !== undefined) updates.parent_id = parent_id;

  const result = await db.update(agents).set(updates).where(eq(agents.id, agentId)).returning();

  if (result.length === 0) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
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
  const agentId = parseInt(id, 10);
  if (isNaN(agentId)) {
    return NextResponse.json({ error: "Invalid agent ID" }, { status: 400 });
  }

  const result = await db.delete(agents).where(eq(agents.id, agentId)).returning();

  if (result.length === 0) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, id: agentId });
}
