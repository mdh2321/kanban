import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { agentActivity } from "@/db/schema";
import { desc } from "drizzle-orm";
import { validateApiKey } from "@/lib/api-auth";

const VALID_TYPES = ["info", "success", "error", "warning", "task_start", "task_end"];

export async function GET(request: NextRequest) {
  const authError = validateApiKey(request);
  if (authError) return authError;

  const limit = Number(request.nextUrl.searchParams.get("limit")) || 50;

  const results = await db
    .select()
    .from(agentActivity)
    .orderBy(desc(agentActivity.created_at))
    .limit(limit);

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

  const { agent_name, type, message, metadata } = body as {
    agent_name?: string;
    type?: string;
    message?: string;
    metadata?: string;
  };

  if (!agent_name || typeof agent_name !== "string") {
    return NextResponse.json({ error: "agent_name is required" }, { status: 400 });
  }

  if (!message || typeof message !== "string") {
    return NextResponse.json({ error: "message is required" }, { status: 400 });
  }

  if (type && !VALID_TYPES.includes(type)) {
    return NextResponse.json(
      { error: `Invalid type. Must be one of: ${VALID_TYPES.join(", ")}` },
      { status: 400 }
    );
  }

  const result = await db.insert(agentActivity).values({
    agent_name: agent_name.trim(),
    type: (type as "info" | "success" | "error" | "warning" | "task_start" | "task_end") || "info",
    message: message.trim(),
    metadata: metadata || null,
  }).returning();

  return NextResponse.json(result[0], { status: 201 });
}
