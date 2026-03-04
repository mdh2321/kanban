import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { agents } from "@/db/schema";
import { desc } from "drizzle-orm";
import { validateApiKey } from "@/lib/api-auth";

const VALID_STATUSES = ["active", "inactive"];

export async function GET(request: NextRequest) {
  const authError = validateApiKey(request);
  if (authError) return authError;

  const results = await db.select().from(agents).orderBy(desc(agents.updated_at));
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

  const { name, role, status, parent_id } = body as {
    name?: string;
    role?: string;
    status?: string;
    parent_id?: number | null;
  };

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }

  if (status && !VALID_STATUSES.includes(status)) {
    return NextResponse.json(
      { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}` },
      { status: 400 }
    );
  }

  const result = await db.insert(agents).values({
    name: name.trim(),
    role: role?.trim() || null,
    status: (status as "active" | "inactive") || "active",
    parent_id: parent_id ?? null,
  }).returning();

  return NextResponse.json(result[0], { status: 201 });
}
