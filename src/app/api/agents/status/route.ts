import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { agentStatus } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export async function GET() {
  const result = await db
    .select()
    .from(agentStatus)
    .where(eq(agentStatus.agent_name, "Bort"));

  if (!result[0]) {
    return NextResponse.json({ status: "offline", current_task: null });
  }

  const row = result[0];
  const lastSeen = new Date(row.last_seen).getTime();
  const twoMinutesAgo = Date.now() - 2 * 60 * 1000;

  if (lastSeen < twoMinutesAgo) {
    return NextResponse.json({ status: "offline", current_task: null });
  }

  return NextResponse.json({ status: row.status, current_task: row.current_task });
}

export async function POST(request: NextRequest) {
  const apiKey = request.headers.get("x-api-key");
  if (apiKey !== process.env.SYNC_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { status, current_task } = body as {
    status?: string;
    current_task?: string | null;
  };

  if (!status || !["online", "offline", "working"].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  // Upsert
  const existing = await db
    .select()
    .from(agentStatus)
    .where(eq(agentStatus.agent_name, "Bort"));

  if (existing.length === 0) {
    await db.insert(agentStatus).values({
      agent_name: "Bort",
      status: status as "online" | "offline" | "working",
      last_seen: new Date().toISOString(),
      current_task: current_task ?? null,
    });
  } else {
    await db
      .update(agentStatus)
      .set({
        status: status as "online" | "offline" | "working",
        last_seen: new Date().toISOString(),
        current_task: current_task ?? null,
      })
      .where(eq(agentStatus.agent_name, "Bort"));
  }

  return NextResponse.json({ ok: true });
}
