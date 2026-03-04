"use server";

import { db } from "@/db";
import { cards } from "@/db/schema";
import { eq, asc, sql } from "drizzle-orm";
import type { Card, ColumnId, CreateCardInput, UpdateCardInput } from "@/lib/types";

export async function getCards(): Promise<Card[]> {
  return await db
    .select()
    .from(cards)
    .orderBy(asc(cards.position)) as Card[];
}

export async function createCard(input: CreateCardInput): Promise<Card> {
  const targetColumn = input.column || "backlog";

  const maxPos = await db
    .select({ max: sql<number>`COALESCE(MAX(position), -1)` })
    .from(cards)
    .where(eq(cards.column, targetColumn));

  const newPosition = (maxPos[0]?.max ?? -1) + 1;

  const result = await db.insert(cards).values({
    title: input.title.trim(),
    description: input.description?.trim() || null,
    column: targetColumn,
    priority: input.priority || "medium",
    position: newPosition,
    assignee: input.assignee ?? null,
    project_id: input.project_id ?? null,
  }).returning();

  return result[0] as Card;
}

export async function updateCard(id: number, input: UpdateCardInput): Promise<Card> {
  const updates: Record<string, unknown> = {
    updated_at: sql`CURRENT_TIMESTAMP`,
  };
  if (input.title !== undefined) updates.title = input.title.trim();
  if (input.description !== undefined) updates.description = input.description?.trim() || null;
  if (input.column !== undefined) updates.column = input.column;
  if (input.priority !== undefined) updates.priority = input.priority;
  if (input.position !== undefined) updates.position = input.position;
  if (input.assignee !== undefined) updates.assignee = input.assignee;
  if (input.project_id !== undefined) updates.project_id = input.project_id;

  // If moving to a new column, auto-set position to end
  if (input.column !== undefined && input.position === undefined) {
    const maxPos = await db
      .select({ max: sql<number>`COALESCE(MAX(position), -1)` })
      .from(cards)
      .where(eq(cards.column, input.column));
    updates.position = (maxPos[0]?.max ?? -1) + 1;
  }

  const result = await db
    .update(cards)
    .set(updates)
    .where(eq(cards.id, id))
    .returning();

  return result[0] as Card;
}

export async function deleteCard(id: number): Promise<void> {
  await db.delete(cards).where(eq(cards.id, id));
}

export async function moveCard(id: number, targetColumn: ColumnId, position?: number): Promise<Card> {
  return updateCard(id, { column: targetColumn, position });
}
