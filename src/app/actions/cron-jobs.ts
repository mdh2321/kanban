"use server";

import { db } from "@/db";
import { cronJobs } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import type { CronJob, CreateCronJobInput, UpdateCronJobInput } from "@/lib/types";

export async function getCronJobs(): Promise<CronJob[]> {
  return await db
    .select()
    .from(cronJobs)
    .orderBy(desc(cronJobs.updated_at)) as CronJob[];
}

export async function getCronJob(id: number): Promise<CronJob | null> {
  const result = await db
    .select()
    .from(cronJobs)
    .where(eq(cronJobs.id, id));
  return (result[0] as CronJob) ?? null;
}

export async function createCronJob(input: CreateCronJobInput): Promise<CronJob> {
  const result = await db.insert(cronJobs).values({
    name: input.name.trim(),
    description: input.description?.trim() || null,
    schedule: input.schedule.trim(),
    status: input.status || "active",
    last_run: input.last_run ?? null,
    next_run: input.next_run ?? null,
  }).returning();
  return result[0] as CronJob;
}

export async function updateCronJob(id: number, input: UpdateCronJobInput): Promise<CronJob> {
  const updates: Record<string, unknown> = {
    updated_at: sql`CURRENT_TIMESTAMP`,
  };
  if (input.name !== undefined) updates.name = input.name.trim();
  if (input.description !== undefined) updates.description = input.description?.trim() || null;
  if (input.schedule !== undefined) updates.schedule = input.schedule.trim();
  if (input.status !== undefined) updates.status = input.status;
  if (input.last_run !== undefined) updates.last_run = input.last_run;
  if (input.next_run !== undefined) updates.next_run = input.next_run;

  const result = await db
    .update(cronJobs)
    .set(updates)
    .where(eq(cronJobs.id, id))
    .returning();
  return result[0] as CronJob;
}

export async function deleteCronJob(id: number): Promise<void> {
  await db.delete(cronJobs).where(eq(cronJobs.id, id));
}
