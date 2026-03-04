"use client";

import type { Project, ProjectStatus } from "@/lib/types";

interface ProjectRowProps {
  project: Project;
  onClick: () => void;
  isLast: boolean;
}

const STATUS_COLORS: Record<ProjectStatus, string> = {
  active: "#10b981",
  paused: "#f59e0b",
  completed: "#6b7280",
};

const STATUS_LABELS: Record<ProjectStatus, string> = {
  active: "Active",
  paused: "Paused",
  completed: "Completed",
};

export function ProjectRow({ project, onClick, isLast }: ProjectRowProps) {
  const statusColor = STATUS_COLORS[project.status];

  return (
    <div
      className="flex cursor-pointer items-center gap-4 px-5 py-3.5"
      style={{
        background: "var(--bg-card)",
        borderBottom: isLast ? "none" : "1px solid var(--border)",
      }}
      onClick={onClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "var(--bg-card-hover)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "var(--bg-card)";
      }}
    >
      <div
        className="h-2 w-2 flex-shrink-0 rounded-full"
        style={{ backgroundColor: statusColor }}
      />
      <div className="flex-1 min-w-0">
        <span className="text-[13px] font-medium" style={{ color: "var(--fg)" }}>
          {project.name}
        </span>
        {project.description && (
          <p
            className="mt-0.5 truncate text-xs"
            style={{ color: "var(--fg-muted)" }}
          >
            {project.description}
          </p>
        )}
      </div>
      <span
        className="flex-shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
        style={{
          color: statusColor,
          background: `${statusColor}15`,
        }}
      >
        {STATUS_LABELS[project.status]}
      </span>
    </div>
  );
}
