"use client";

import { useState, useCallback, useEffect } from "react";
import type { Agent } from "@/lib/types";
import { getAgents, createAgent, updateAgent, deleteAgent } from "@/app/actions/agents";
import { AgentNode } from "./agent-node";
import { AgentDialog } from "./agent-dialog";
import { PageHeader } from "@/components/layout/page-header";

interface TreeNode {
  agent: Agent;
  children: TreeNode[];
}

function buildTree(agents: Agent[]): TreeNode[] {
  const map = new Map<number, TreeNode>();
  const roots: TreeNode[] = [];

  for (const agent of agents) {
    map.set(agent.id, { agent, children: [] });
  }

  for (const agent of agents) {
    const node = map.get(agent.id)!;
    if (agent.parent_id && map.has(agent.parent_id)) {
      map.get(agent.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

export function AgentTree() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogState, setDialogState] = useState<
    | { mode: "closed" }
    | { mode: "create" }
    | { mode: "edit"; agent: Agent }
  >({ mode: "closed" });

  const refresh = useCallback(async () => {
    const data = await getAgents();
    setAgents(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleSave = async (data: { name: string; role: string; status: "active" | "inactive"; parent_id: number | null }) => {
    if (dialogState.mode === "create") {
      await createAgent(data);
    } else if (dialogState.mode === "edit") {
      await updateAgent(dialogState.agent.id, data);
    }
    setDialogState({ mode: "closed" });
    refresh();
  };

  const handleDelete = async (id: number) => {
    await deleteAgent(id);
    setDialogState({ mode: "closed" });
    refresh();
  };

  const tree = buildTree(agents);

  return (
    <>
      <PageHeader
        title="Agents"
        action={
          <button
            onClick={() => setDialogState({ mode: "create" })}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)" }}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
          >
            + New Agent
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
        ) : agents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <span className="text-sm" style={{ color: "var(--fg-muted)" }}>No agents yet</span>
            <span className="mt-1 text-xs" style={{ color: "var(--fg-muted)" }}>Build your AI org chart</span>
          </div>
        ) : (
          <div className="flex justify-center pt-4">
            {tree.map((node) => (
              <OrgNode
                key={node.agent.id}
                node={node}
                onEdit={(a) => setDialogState({ mode: "edit", agent: a })}
              />
            ))}
          </div>
        )}
      </div>

      {dialogState.mode !== "closed" && (
        <AgentDialog
          agent={dialogState.mode === "edit" ? dialogState.agent : null}
          agents={agents}
          onSave={handleSave}
          onDelete={dialogState.mode === "edit" ? () => handleDelete(dialogState.agent.id) : undefined}
          onClose={() => setDialogState({ mode: "closed" })}
        />
      )}
    </>
  );
}

function OrgNode({ node, onEdit }: { node: TreeNode; onEdit: (a: Agent) => void }) {
  const hasChildren = node.children.length > 0;
  const childCount = node.children.length;

  return (
    <div className="flex flex-col items-center">
      <AgentNode agent={node.agent} onClick={() => onEdit(node.agent)} />

      {hasChildren && (
        <>
          {/* Vertical line from parent down to horizontal bar */}
          <div style={{ width: 1, height: 20, background: "var(--border)" }} />

          {/* Children row */}
          <div className="flex items-start">
            {node.children.map((child, i) => (
              <div key={child.agent.id} className="flex flex-col items-center">
                {/* Connector area: left-half border + vertical line + right-half border */}
                <div className="flex w-full" style={{ height: 20 }}>
                  <div
                    className="flex-1"
                    style={{
                      borderBottom: i > 0 ? "1px solid var(--border)" : "none",
                    }}
                  />
                  <div style={{ width: 1, height: 20, background: "var(--border)" }} />
                  <div
                    className="flex-1"
                    style={{
                      borderBottom: i < childCount - 1 ? "1px solid var(--border)" : "none",
                    }}
                  />
                </div>
                {/* Recurse with horizontal spacing */}
                <div style={{ padding: "0 12px" }}>
                  <OrgNode node={child} onEdit={onEdit} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
