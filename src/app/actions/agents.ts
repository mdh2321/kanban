"use server";

import { db } from "@/db";
import { agents, agentStatus } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import type { Agent, CreateAgentInput, UpdateAgentInput, AgentLiveStatus } from "@/lib/types";

export async function getAgents(): Promise<Agent[]> {
  return await db
    .select()
    .from(agents)
    .orderBy(desc(agents.updated_at)) as Agent[];
}

export async function getAgent(id: number): Promise<Agent | null> {
  const result = await db
    .select()
    .from(agents)
    .where(eq(agents.id, id));
  return (result[0] as Agent) ?? null;
}

export async function createAgent(input: CreateAgentInput): Promise<Agent> {
  const result = await db.insert(agents).values({
    name: input.name.trim(),
    role: input.role?.trim() || null,
    status: input.status || "active",
    parent_id: input.parent_id ?? null,
  }).returning();
  return result[0] as Agent;
}

export async function updateAgent(id: number, input: UpdateAgentInput): Promise<Agent> {
  const updates: Record<string, unknown> = {
    updated_at: sql`CURRENT_TIMESTAMP`,
  };
  if (input.name !== undefined) updates.name = input.name.trim();
  if (input.role !== undefined) updates.role = input.role?.trim() || null;
  if (input.status !== undefined) updates.status = input.status;
  if (input.parent_id !== undefined) updates.parent_id = input.parent_id;

  const result = await db
    .update(agents)
    .set(updates)
    .where(eq(agents.id, id))
    .returning();
  return result[0] as Agent;
}

export async function deleteAgent(id: number): Promise<void> {
  await db.delete(agents).where(eq(agents.id, id));
}

export async function getAgentLiveStatus(name: string = "Bort"): Promise<AgentLiveStatus | null> {
  const result = await db
    .select()
    .from(agentStatus)
    .where(eq(agentStatus.agent_name, name));

  if (!result[0]) return null;

  const row = result[0] as AgentLiveStatus;

  // If last_seen > 2 minutes ago, treat as offline
  const lastSeen = new Date(row.last_seen).getTime();
  const twoMinutesAgo = Date.now() - 2 * 60 * 1000;
  if (lastSeen < twoMinutesAgo) {
    return { ...row, status: "offline", current_task: null };
  }

  return row;
}
