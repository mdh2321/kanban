import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cards } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { validateApiKey } from "@/lib/api-auth";

const VALID_COLUMNS = ["backlog", "in_progress", "review", "done"];
const VALID_ASSIGNEES = ["marcus", "bort"];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = validateApiKey(request);
  if (authError) return authError;

  const { id } = await params;
  const cardId = parseInt(id, 10);
  if (isNaN(cardId)) {
    return NextResponse.json({ error: "Invalid card ID" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { title, description, column, priority, position, assignee, project_id } = body as {
    title?: string;
    description?: string;
    column?: string;
    priority?: string;
    position?: number;
    assignee?: string | null;
    project_id?: number | null;
  };

  if (column && !VALID_COLUMNS.includes(column)) {
    return NextResponse.json(
      { error: `Invalid column. Must be one of: ${VALID_COLUMNS.join(", ")}` },
      { status: 400 }
    );
  }

  if (priority && !["low", "medium", "high"].includes(priority)) {
    return NextResponse.json(
      { error: "Invalid priority. Must be one of: low, medium, high" },
      { status: 400 }
    );
  }

  if (assignee && !VALID_ASSIGNEES.includes(assignee)) {
    return NextResponse.json(
      { error: `Invalid assignee. Must be one of: ${VALID_ASSIGNEES.join(", ")}` },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = {
    updated_at: sql`CURRENT_TIMESTAMP`,
  };
  if (title !== undefined) updates.title = title.trim();
  if (description !== undefined) updates.description = description?.trim() || null;
  if (column !== undefined) updates.column = column;
  if (priority !== undefined) updates.priority = priority;
  if (position !== undefined) updates.position = position;
  if (assignee !== undefined) updates.assignee = assignee;
  if (project_id !== undefined) updates.project_id = project_id;

  const result = await db
    .update(cards)
    .set(updates)
    .where(eq(cards.id, cardId))
    .returning();

  if (result.length === 0) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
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
  const cardId = parseInt(id, 10);
  if (isNaN(cardId)) {
    return NextResponse.json({ error: "Invalid card ID" }, { status: 400 });
  }

  const result = await db
    .delete(cards)
    .where(eq(cards.id, cardId))
    .returning();

  if (result.length === 0) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, id: cardId });
}
