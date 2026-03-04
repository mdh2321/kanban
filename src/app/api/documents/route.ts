import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { desc } from "drizzle-orm";
import { validateApiKey } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
  const authError = validateApiKey(request);
  if (authError) return authError;

  const results = await db.select().from(documents).orderBy(desc(documents.updated_at));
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

  const { title, content } = body as {
    title?: string;
    content?: string;
  };

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }

  const result = await db.insert(documents).values({
    title: title.trim(),
    content: content?.trim() || null,
  }).returning();

  return NextResponse.json(result[0], { status: 201 });
}
