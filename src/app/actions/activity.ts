"use server";

import { db } from "@/db";
import { agentActivity } from "@/db/schema";
import { desc } from "drizzle-orm";
import type { AgentActivityEntry } from "@/lib/types";

export async function getAgentActivity(limit: number = 50): Promise<AgentActivityEntry[]> {
  return await db
    .select()
    .from(agentActivity)
    .orderBy(desc(agentActivity.created_at))
    .limit(limit) as AgentActivityEntry[];
}
