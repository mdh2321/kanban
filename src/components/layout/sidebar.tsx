"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getAgentLiveStatus } from "@/app/actions/agents";
import type { AgentLiveStatus } from "@/lib/types";

const NAV_ITEMS = [
  {
    href: "/tasks",
    label: "Tasks",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="12" height="12" rx="2" />
        <path d="M5.5 8l2 2 3.5-3.5" />
      </svg>
    ),
  },
  {
    href: "/projects",
    label: "Projects",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 4h12M2 8h12M2 12h8" />
      </svg>
    ),
  },
  {
    href: "/calendar",
    label: "Calendar",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="12" height="11" rx="2" />
        <path d="M5 1v3M11 1v3M2 7h12" />
      </svg>
    ),
  },
  {
    href: "/documents",
    label: "Documents",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 1H4a1 1 0 00-1 1v12a1 1 0 001 1h8a1 1 0 001-1V5L9 1z" />
        <path d="M9 1v4h4" />
      </svg>
    ),
  },
  {
    href: "/activity",
    label: "Activity",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="1 8 4 8 6 3 10 13 12 8 15 8" />
      </svg>
    ),
  },
  {
    href: "/agents",
    label: "Agents",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="8" cy="5" r="2.5" />
        <path d="M3 14c0-2.8 2.2-5 5-5s5 2.2 5 5" />
      </svg>
    ),
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const [bortStatus, setBortStatus] = useState<AgentLiveStatus | null>(null);

  const pollStatus = useCallback(async () => {
    const status = await getAgentLiveStatus("Bort");
    setBortStatus(status);
  }, []);

  useEffect(() => {
    pollStatus();
    const interval = setInterval(pollStatus, 30000);
    return () => clearInterval(interval);
  }, [pollStatus]);

  const isOnlineOrWorking = bortStatus?.status === "online" || bortStatus?.status === "working";
  const statusLabel = bortStatus?.status === "working"
    ? "Working"
    : bortStatus?.status === "online"
    ? "Online"
    : "Offline";

  return (
    <aside
      className="relative flex h-screen flex-shrink-0 flex-col"
      style={{
        width: collapsed ? 56 : 240,
        background: "var(--bg-surface)",
        borderRight: "1px solid var(--border)",
        transition: "width 200ms cubic-bezier(0.4, 0, 0.2, 1)",
        overflow: "hidden",
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center px-3.5 py-5"
        style={{ minWidth: collapsed ? undefined : 240 }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
            style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}
          >
            M
          </div>
          <h1
            className="text-sm font-semibold"
            style={{
              color: "var(--fg)",
              whiteSpace: "nowrap",
              opacity: collapsed ? 0 : 1,
              width: collapsed ? 0 : "auto",
              overflow: "hidden",
              transition: "opacity 150ms ease",
            }}
          >
            Mission Control
          </h1>
        </div>
      </div>

      {/* Toggle */}
      <div className="px-3">
        <button
          onClick={onToggle}
          className="flex items-center rounded-lg py-2"
          style={{
            paddingLeft: 12,
            borderLeft: "2px solid transparent",
            color: "var(--fg-muted)",
            background: "transparent",
            width: collapsed ? "auto" : "100%",
            justifyContent: collapsed ? "flex-start" : "flex-end",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.06)";
            e.currentTarget.style.color = "var(--fg)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--fg-muted)";
          }}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="flex-shrink-0"
            style={{
              transform: collapsed ? "rotate(180deg)" : "none",
              transition: "transform 200ms ease",
            }}
          >
            <path d="M10 2L5 8l5 6" />
          </svg>
        </button>
      </div>

      {/* Nav */}
      <nav className="mt-2 flex flex-1 flex-col gap-0.5 px-3" style={{ minWidth: 240 }}>
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium"
              style={{
                color: isActive ? "var(--fg)" : "var(--fg-secondary)",
                background: isActive ? "rgba(255,255,255,0.06)" : "transparent",
                borderLeft: isActive
                  ? "2px solid #3b82f6"
                  : "2px solid transparent",
                whiteSpace: "nowrap",
              }}
              title={collapsed ? item.label : undefined}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                  e.currentTarget.style.color = "var(--fg)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "var(--fg-secondary)";
                }
              }}
            >
              <span className="flex-shrink-0" style={{ opacity: isActive ? 1 : 0.6 }}>{item.icon}</span>
              <span
                style={{
                  opacity: collapsed ? 0 : 1,
                  transition: "opacity 150ms ease",
                }}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Bort Status */}
      <div
        className="flex items-center gap-3 px-5 py-3"
        style={{ borderTop: "1px solid var(--border)", minWidth: 240 }}
      >
        <div className="relative flex-shrink-0">
          <div
            className="h-2.5 w-2.5 rounded-full"
            style={{
              backgroundColor: isOnlineOrWorking ? "#10b981" : "#6b7280",
              boxShadow: isOnlineOrWorking ? "0 0 6px rgba(16,185,129,0.5)" : "none",
              animation: isOnlineOrWorking ? "pulse-dot 2s ease-in-out infinite" : "none",
            }}
          />
        </div>
        <div
          className="flex min-w-0 flex-col"
          style={{
            opacity: collapsed ? 0 : 1,
            transition: "opacity 150ms ease",
          }}
        >
          <span className="text-[12px] font-medium" style={{ color: "var(--fg-secondary)" }}>
            Bort — {statusLabel}
          </span>
          {bortStatus?.status === "working" && bortStatus.current_task && (
            <span className="truncate text-[11px]" style={{ color: "var(--fg-muted)" }}>
              {bortStatus.current_task}
            </span>
          )}
        </div>
      </div>

      {/* User */}
      <div
        className="flex items-center gap-3 px-5 py-4"
        style={{ borderTop: "1px solid var(--border)", minWidth: 240 }}
      >
        <div
          className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold"
          style={{ background: "rgba(59,130,246,0.15)", color: "#3b82f6" }}
        >
          M
        </div>
        <span
          className="text-[13px] font-medium"
          style={{
            color: "var(--fg-secondary)",
            opacity: collapsed ? 0 : 1,
            transition: "opacity 150ms ease",
            whiteSpace: "nowrap",
          }}
        >
          Marcus
        </span>
      </div>

      {/* Pulse animation */}
      <style>{`
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </aside>
  );
}
