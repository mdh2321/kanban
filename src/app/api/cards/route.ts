import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cards } from "@/db/schema";
import { eq, and, asc, sql } from "drizzle-orm";
import { validateApiKey } from "@/lib/api-auth";
import type { ColumnId, Assignee } from "@/lib/types";

const VALID_COLUMNS = ["backlog", "in_progress", "review", "done"];
const VALID_ASSIGNEES = ["marcus", "bort"];

export async function GET(request: NextRequest) {
  const authError = validateApiKey(request);
  if (authError) return authError;

  const column = request.nextUrl.searchParams.get("column");
  const assignee = request.nextUrl.searchParams.get("assignee");
  const projectId = request.nextUrl.searchParams.get("project_id");

  if (column && !VALID_COLUMNS.includes(column)) {
    return NextResponse.json(
      { error: `Invalid column. Must be one of: ${VALID_COLUMNS.join(", ")}` },
      { status: 400 }
    );
  }

  if (assignee && !VALID_ASSIGNEES.includes(assignee)) {
    return NextResponse.json(
      { error: `Invalid assignee. Must be one of: ${VALID_ASSIGNEES.join(", ")}` },
      { status: 400 }
    );
  }

  const conditions = [];
  if (column) conditions.push(eq(cards.column, column as ColumnId));
  if (assignee) conditions.push(eq(cards.assignee, assignee as Assignee));
  if (projectId) conditions.push(eq(cards.project_id, parseInt(projectId, 10)));

  const results = conditions.length > 0
    ? await db.select().from(cards).where(and(...conditions)).orderBy(asc(cards.position))
    : await db.select().from(cards).orderBy(asc(cards.column), asc(cards.position));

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

  const { title, description, column, priority, assignee, project_id } = body as {
    title?: string;
    description?: string;
    column?: string;
    priority?: string;
    assignee?: string;
    project_id?: number;
  };

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }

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

  const targetColumn = (column || "backlog") as ColumnId;

  const maxPos = await db
    .select({ max: sql<number>`COALESCE(MAX(position), -1)` })
    .from(cards)
    .where(eq(cards.column, targetColumn));

  const newPosition = (maxPos[0]?.max ?? -1) + 1;

  const result = await db.insert(cards).values({
    title: title.trim(),
    description: description?.trim() || null,
    column: targetColumn,
    priority: (priority as "low" | "medium" | "high") || "medium",
    position: newPosition,
    assignee: (assignee as Assignee) || null,
    project_id: project_id ?? null,
  }).returning();

  return NextResponse.json(result[0], { status: 201 });
}
