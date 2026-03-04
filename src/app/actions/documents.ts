"use server";

import { db } from "@/db";
import { documents } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import type { Document, CreateDocumentInput, UpdateDocumentInput } from "@/lib/types";

export async function getDocuments(): Promise<Document[]> {
  return await db
    .select()
    .from(documents)
    .orderBy(desc(documents.updated_at)) as Document[];
}

export async function getDocument(id: number): Promise<Document | null> {
  const result = await db
    .select()
    .from(documents)
    .where(eq(documents.id, id));
  return (result[0] as Document) ?? null;
}

export async function createDocument(input: CreateDocumentInput): Promise<Document> {
  const result = await db.insert(documents).values({
    title: input.title.trim(),
    content: input.content?.trim() || null,
  }).returning();
  return result[0] as Document;
}

export async function updateDocument(id: number, input: UpdateDocumentInput): Promise<Document> {
  const updates: Record<string, unknown> = {
    updated_at: sql`CURRENT_TIMESTAMP`,
  };
  if (input.title !== undefined) updates.title = input.title.trim();
  if (input.content !== undefined) updates.content = input.content?.trim() || null;

  const result = await db
    .update(documents)
    .set(updates)
    .where(eq(documents.id, id))
    .returning();
  return result[0] as Document;
}

export async function deleteDocument(id: number): Promise<void> {
  await db.delete(documents).where(eq(documents.id, id));
}
