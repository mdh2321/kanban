"use client";

import { useState, useCallback, useEffect } from "react";
import type { AgentActivityEntry, ActivityType } from "@/lib/types";
import { getAgentActivity } from "@/app/actions/activity";
import { PageHeader } from "@/components/layout/page-header";

const TYPE_CONFIG: Record<ActivityType, { color: string; bg: string; icon: string; label: string }> = {
  info: { color: "#3b82f6", bg: "rgba(59,130,246,0.12)", icon: "i", label: "Info" },
  success: { color: "#10b981", bg: "rgba(16,185,129,0.12)", icon: "\u2713", label: "Success" },
  error: { color: "#f43f5e", bg: "rgba(244,63,94,0.12)", icon: "\u2717", label: "Error" },
  warning: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)", icon: "!", label: "Warning" },
  task_start: { color: "#8b5cf6", bg: "rgba(139,92,246,0.12)", icon: "\u25B6", label: "Started" },
  task_end: { color: "#06b6d4", bg: "rgba(6,182,212,0.12)", icon: "\u25A0", label: "Finished" },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function ActivityFeed() {
  const [entries, setEntries] = useState<AgentActivityEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await getAgentActivity(100);
    setEntries(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 15000);
    return () => clearInterval(interval);
  }, [refresh]);

  return (
    <>
      <PageHeader
        title="Activity"
        action={
          <button
            onClick={refresh}
            className="rounded-xl px-4 py-2 text-xs font-semibold"
            style={{ color: "var(--fg-secondary)", background: "var(--bg-card)", border: "1px solid var(--border)" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-card-hover)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "var(--bg-card)"; }}
          >
            Refresh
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
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-sm" style={{ color: "var(--fg-muted)" }}>
              No activity yet
            </div>
            <div className="mt-1 text-xs" style={{ color: "var(--fg-muted)", opacity: 0.6 }}>
              Agent activity will appear here as agents report their actions
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl">
            {/* Timeline */}
            <div className="relative">
              {/* Vertical line */}
              <div
                className="absolute left-[19px] top-0 bottom-0 w-px"
                style={{ background: "var(--border)" }}
              />

              {entries.map((entry, i) => {
                const config = TYPE_CONFIG[entry.type] || TYPE_CONFIG.info;
                const showDateHeader = i === 0 ||
                  new Date(entry.created_at).toDateString() !== new Date(entries[i - 1].created_at).toDateString();

                return (
                  <div key={entry.id}>
                    {showDateHeader && (
                      <div className="relative mb-3 mt-1 flex items-center pl-12" style={{ paddingTop: i === 0 ? 0 : 16 }}>
                        <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--fg-muted)" }}>
                          {new Date(entry.created_at).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                        </span>
                      </div>
                    )}
                    <div className="relative flex items-start gap-4 py-1.5">
                      {/* Dot */}
                      <div
                        className="relative z-10 flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-full text-xs font-bold"
                        style={{ background: config.bg, color: config.color, border: `1px solid ${config.color}30` }}
                      >
                        {config.icon}
                      </div>

                      {/* Content */}
                      <div
                        className="flex-1 rounded-xl px-4 py-3"
                        style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold" style={{ color: config.color }}>
                                {entry.agent_name}
                              </span>
                              <span
                                className="rounded-md px-1.5 py-0.5 text-[10px] font-medium"
                                style={{ background: config.bg, color: config.color }}
                              >
                                {config.label}
                              </span>
                            </div>
                            <p className="mt-1 text-[13px] leading-relaxed" style={{ color: "var(--fg)" }}>
                              {entry.message}
                            </p>
                            {entry.metadata && (
                              <pre
                                className="mt-2 overflow-x-auto rounded-lg p-2 text-[11px]"
                                style={{ background: "var(--bg-input)", color: "var(--fg-muted)", border: "1px solid var(--border)" }}
                              >
                                {(() => {
                                  try { return JSON.stringify(JSON.parse(entry.metadata), null, 2); }
                                  catch { return entry.metadata; }
                                })()}
                              </pre>
                            )}
                          </div>
                          <span className="flex-shrink-0 text-[11px]" style={{ color: "var(--fg-muted)" }}>
                            {timeAgo(entry.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
