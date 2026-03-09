"use server";

import { db } from "@/db";
import { cronJobRuns } from "@/db/schema";
import { eq, desc, and, gte } from "drizzle-orm";
import type { CronJobRun } from "@/lib/types";

export async function getCronJobRuns(cronJobId: number, limit: number = 10): Promise<CronJobRun[]> {
  return await db
    .select()
    .from(cronJobRuns)
    .where(eq(cronJobRuns.cron_job_id, cronJobId))
    .orderBy(desc(cronJobRuns.started_at))
    .limit(limit) as CronJobRun[];
}

export async function getRecentCronRuns(since?: string): Promise<CronJobRun[]> {
  const sinceDate = since || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  return await db
    .select()
    .from(cronJobRuns)
    .where(gte(cronJobRuns.started_at, sinceDate))
    .orderBy(desc(cronJobRuns.started_at)) as CronJobRun[];
}

export async function getLatestCronRuns(): Promise<Map<number, CronJobRun>> {
  // Get the most recent run for each cron job
  const allRuns = await db
    .select()
    .from(cronJobRuns)
    .orderBy(desc(cronJobRuns.started_at)) as CronJobRun[];

  const latest = new Map<number, CronJobRun>();
  for (const run of allRuns) {
    if (!latest.has(run.cron_job_id)) {
      latest.set(run.cron_job_id, run);
    }
  }
  return latest;
}
