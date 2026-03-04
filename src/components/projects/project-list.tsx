"use client";

import { useState, useCallback, useEffect } from "react";
import type { Project } from "@/lib/types";
import { getProjects, createProject, updateProject, deleteProject } from "@/app/actions/projects";
import { ProjectRow } from "./project-row";
import { ProjectDialog } from "./project-dialog";
import { PageHeader } from "@/components/layout/page-header";

export function ProjectList() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogState, setDialogState] = useState<
    | { mode: "closed" }
    | { mode: "create" }
    | { mode: "edit"; project: Project }
  >({ mode: "closed" });

  const refresh = useCallback(async () => {
    const data = await getProjects();
    setProjects(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleSave = async (data: { name: string; description: string; status: "active" | "paused" | "completed" }) => {
    if (dialogState.mode === "create") {
      await createProject(data);
    } else if (dialogState.mode === "edit") {
      await updateProject(dialogState.project.id, data);
    }
    setDialogState({ mode: "closed" });
    refresh();
  };

  const handleDelete = async (id: number) => {
    await deleteProject(id);
    setDialogState({ mode: "closed" });
    refresh();
  };

  const activeProjects = projects.filter((p) => p.status === "active");
  const pausedProjects = projects.filter((p) => p.status === "paused");
  const completedProjects = projects.filter((p) => p.status === "completed");

  return (
    <>
      <PageHeader
        title="Projects"
        action={
          <button
            onClick={() => setDialogState({ mode: "create" })}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)" }}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
          >
            + New Project
          </button>
        }
      />

      <div className="flex-1 overflow-auto px-8 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div
              className="h-6 w-6 animate-spin rounded-full border-2 border-t-transparent"
              style={{ borderColor: "var(--fg-muted)", borderTopColor: "transparent" }}
            />
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <span className="text-sm" style={{ color: "var(--fg-muted)" }}>
              No projects yet
            </span>
            <span className="mt-1 text-xs" style={{ color: "var(--fg-muted)" }}>
              Create one to get started
            </span>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {activeProjects.length > 0 && (
              <ProjectGroup label="Active" projects={activeProjects} onEdit={(p) => setDialogState({ mode: "edit", project: p })} />
            )}
            {pausedProjects.length > 0 && (
              <ProjectGroup label="Paused" projects={pausedProjects} onEdit={(p) => setDialogState({ mode: "edit", project: p })} />
            )}
            {completedProjects.length > 0 && (
              <ProjectGroup label="Completed" projects={completedProjects} onEdit={(p) => setDialogState({ mode: "edit", project: p })} />
            )}
          </div>
        )}
      </div>

      {dialogState.mode !== "closed" && (
        <ProjectDialog
          project={dialogState.mode === "edit" ? dialogState.project : null}
          onSave={handleSave}
          onDelete={dialogState.mode === "edit" ? () => handleDelete(dialogState.project.id) : undefined}
          onClose={() => setDialogState({ mode: "closed" })}
        />
      )}
    </>
  );
}

function ProjectGroup({ label, projects, onEdit }: { label: string; projects: Project[]; onEdit: (p: Project) => void }) {
  return (
    <div>
      <h3
        className="mb-3 text-[11px] font-semibold uppercase tracking-wider"
        style={{ color: "var(--fg-muted)" }}
      >
        {label}
        <span className="ml-2 text-[10px] font-normal">{projects.length}</span>
      </h3>
      <div
        className="overflow-hidden rounded-xl"
        style={{ border: "1px solid var(--border)" }}
      >
        {projects.map((project, i) => (
          <ProjectRow
            key={project.id}
            project={project}
            onClick={() => onEdit(project)}
            isLast={i === projects.length - 1}
          />
        ))}
      </div>
    </div>
  );
}
