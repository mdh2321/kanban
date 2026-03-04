"use server";

import { db } from "@/db";
import { projects } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import type { Project, CreateProjectInput, UpdateProjectInput } from "@/lib/types";

export async function getProjects(): Promise<Project[]> {
  return await db
    .select()
    .from(projects)
    .orderBy(desc(projects.updated_at)) as Project[];
}

export async function getProject(id: number): Promise<Project | null> {
  const result = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id));
  return (result[0] as Project) ?? null;
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const result = await db.insert(projects).values({
    name: input.name.trim(),
    description: input.description?.trim() || null,
    status: input.status || "active",
  }).returning();
  return result[0] as Project;
}

export async function updateProject(id: number, input: UpdateProjectInput): Promise<Project> {
  const updates: Record<string, unknown> = {
    updated_at: sql`CURRENT_TIMESTAMP`,
  };
  if (input.name !== undefined) updates.name = input.name.trim();
  if (input.description !== undefined) updates.description = input.description?.trim() || null;
  if (input.status !== undefined) updates.status = input.status;

  const result = await db
    .update(projects)
    .set(updates)
    .where(eq(projects.id, id))
    .returning();
  return result[0] as Project;
}

export async function deleteProject(id: number): Promise<void> {
  await db.delete(projects).where(eq(projects.id, id));
}
