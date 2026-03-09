import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cronJobRuns } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { validateApiKey } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
  const authError = validateApiKey(request);
  if (authError) return authError;

  const cronJobId = request.nextUrl.searchParams.get("cron_job_id");
  const limit = Number(request.nextUrl.searchParams.get("limit")) || 20;

  let results;
  if (cronJobId) {
    results = await db
      .select()
      .from(cronJobRuns)
      .where(eq(cronJobRuns.cron_job_id, Number(cronJobId)))
      .orderBy(desc(cronJobRuns.started_at))
      .limit(limit);
  } else {
    results = await db
      .select()
      .from(cronJobRuns)
      .orderBy(desc(cronJobRuns.started_at))
      .limit(limit);
  }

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

  const { cron_job_id, status, message, started_at, finished_at } = body as {
    cron_job_id?: number;
    status?: string;
    message?: string;
    started_at?: string;
    finished_at?: string;
  };

  if (!cron_job_id || typeof cron_job_id !== "number") {
    return NextResponse.json({ error: "cron_job_id is required (number)" }, { status: 400 });
  }

  if (!status || !["success", "failure"].includes(status)) {
    return NextResponse.json({ error: "status must be 'success' or 'failure'" }, { status: 400 });
  }

  if (!started_at) {
    return NextResponse.json({ error: "started_at is required" }, { status: 400 });
  }

  const result = await db.insert(cronJobRuns).values({
    cron_job_id,
    status: status as "success" | "failure",
    message: message?.trim() || null,
    started_at,
    finished_at: finished_at || null,
  }).returning();

  return NextResponse.json(result[0], { status: 201 });
}
