"use client";

import type { Agent } from "@/lib/types";

interface AgentNodeProps {
  agent: Agent;
  onClick: () => void;
}

export function AgentNode({ agent, onClick }: AgentNodeProps) {
  const isActive = agent.status === "active";

  return (
    <div
      className="flex w-[160px] cursor-pointer flex-col items-center gap-1.5 rounded-xl px-3 py-3"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
      }}
      onClick={onClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "var(--bg-card-hover)";
        e.currentTarget.style.borderColor = "var(--border-hover)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "var(--bg-card)";
        e.currentTarget.style.borderColor = "var(--border)";
      }}
    >
      <div className="flex items-center gap-2">
        <div
          className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold"
          style={{
            background: isActive ? "rgba(59,130,246,0.15)" : "rgba(107,114,128,0.15)",
            color: isActive ? "#3b82f6" : "#6b7280",
          }}
        >
          {agent.name.charAt(0).toUpperCase()}
        </div>
        <div
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: isActive ? "#10b981" : "#6b7280" }}
          title={isActive ? "Active" : "Inactive"}
        />
      </div>
      <span className="text-center text-[13px] font-medium leading-tight" style={{ color: "var(--fg)" }}>
        {agent.name}
      </span>
      {agent.role && (
        <span className="text-center text-[11px] leading-tight" style={{ color: "var(--fg-muted)" }}>
          {agent.role}
        </span>
      )}
    </div>
  );
}
