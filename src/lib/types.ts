export type ColumnId = "backlog" | "in_progress" | "review" | "done";
export type Priority = "low" | "medium" | "high";
export type Assignee = "marcus" | "bort";
export type ProjectStatus = "active" | "paused" | "completed";
export type CronJobStatus = "active" | "paused";
export type AgentStatus = "active" | "inactive";

export interface Card {
  id: number;
  title: string;
  description: string | null;
  column: ColumnId;
  priority: Priority;
  position: number;
  assignee: Assignee | null;
  project_id: number | null;
  created_at: string;
  updated_at: string;
}

export interface CreateCardInput {
  title: string;
  description?: string;
  column?: ColumnId;
  priority?: Priority;
  assignee?: Assignee | null;
  project_id?: number | null;
}

export interface UpdateCardInput {
  title?: string;
  description?: string;
  column?: ColumnId;
  priority?: Priority;
  position?: number;
  assignee?: Assignee | null;
  project_id?: number | null;
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateProjectInput {
  name: string;
  description?: string;
  status?: ProjectStatus;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
  status?: ProjectStatus;
}

export interface CronJob {
  id: number;
  name: string;
  description: string | null;
  schedule: string;
  status: CronJobStatus;
  last_run: string | null;
  next_run: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateCronJobInput {
  name: string;
  description?: string;
  schedule: string;
  status?: CronJobStatus;
  last_run?: string | null;
  next_run?: string | null;
}

export interface UpdateCronJobInput {
  name?: string;
  description?: string;
  schedule?: string;
  status?: CronJobStatus;
  last_run?: string | null;
  next_run?: string | null;
}

export interface Document {
  id: number;
  title: string;
  content: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateDocumentInput {
  title: string;
  content?: string;
}

export interface UpdateDocumentInput {
  title?: string;
  content?: string;
}

export interface Agent {
  id: number;
  name: string;
  role: string | null;
  status: AgentStatus;
  parent_id: number | null;
  created_at: string;
  updated_at: string;
}

export interface CreateAgentInput {
  name: string;
  role?: string;
  status?: AgentStatus;
  parent_id?: number | null;
}

export interface UpdateAgentInput {
  name?: string;
  role?: string;
  status?: AgentStatus;
  parent_id?: number | null;
}

export type AgentLiveStatusType = "online" | "offline" | "working";

export interface AgentLiveStatus {
  agent_name: string;
  status: AgentLiveStatusType;
  last_seen: string;
  current_task: string | null;
}

export type ActivityType = "info" | "success" | "error" | "warning" | "task_start" | "task_end";
export type CronRunStatus = "success" | "failure";

export interface AgentActivityEntry {
  id: number;
  agent_name: string;
  type: ActivityType;
  message: string;
  metadata: string | null;
  created_at: string;
}

export interface CronJobRun {
  id: number;
  cron_job_id: number;
  status: CronRunStatus;
  message: string | null;
  started_at: string;
  finished_at: string | null;
}

export const COLUMNS: { id: ColumnId; label: string }[] = [
  { id: "backlog", label: "Backlog" },
  { id: "in_progress", label: "In Progress" },
  { id: "review", label: "Review" },
  { id: "done", label: "Done" },
];

export const PRIORITY_COLORS: Record<Priority, string> = {
  high: "#ef4444",
  medium: "#eab308",
  low: "#6b7280",
};
