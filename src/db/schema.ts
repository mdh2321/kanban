import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const cards = sqliteTable("cards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description"),
  column: text("column", { enum: ["backlog", "in_progress", "review", "done"] })
    .notNull()
    .default("backlog"),
  priority: text("priority", { enum: ["low", "medium", "high"] })
    .notNull()
    .default("medium"),
  position: integer("position").notNull().default(0),
  assignee: text("assignee", { enum: ["marcus", "bort"] }),
  project_id: integer("project_id"),
  created_at: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updated_at: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description"),
  status: text("status", { enum: ["active", "paused", "completed"] })
    .notNull()
    .default("active"),
  created_at: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updated_at: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const cronJobs = sqliteTable("cron_jobs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description"),
  schedule: text("schedule").notNull(),
  status: text("status", { enum: ["active", "paused"] })
    .notNull()
    .default("active"),
  last_run: text("last_run"),
  next_run: text("next_run"),
  created_at: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updated_at: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const documents = sqliteTable("documents", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  content: text("content"),
  created_at: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updated_at: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const agentStatus = sqliteTable("agent_status", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  agent_name: text("agent_name").notNull().unique(),
  status: text("status", { enum: ["online", "offline", "working"] })
    .notNull()
    .default("offline"),
  last_seen: text("last_seen")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  current_task: text("current_task"),
});

export const agentActivity = sqliteTable("agent_activity", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  agent_name: text("agent_name").notNull(),
  type: text("type", { enum: ["info", "success", "error", "warning", "task_start", "task_end"] })
    .notNull()
    .default("info"),
  message: text("message").notNull(),
  metadata: text("metadata"), // JSON string for extra context
  created_at: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export const cronJobRuns = sqliteTable("cron_job_runs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  cron_job_id: integer("cron_job_id").notNull(),
  status: text("status", { enum: ["success", "failure"] }).notNull(),
  message: text("message"),
  started_at: text("started_at").notNull(),
  finished_at: text("finished_at"),
});

export const agents = sqliteTable("agents", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  role: text("role"),
  status: text("status", { enum: ["active", "inactive"] })
    .notNull()
    .default("active"),
  parent_id: integer("parent_id"),
  created_at: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updated_at: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});
