"use client";

import type { Card as CardType, Priority, Assignee } from "@/lib/types";

interface CardProps {
  card: CardType;
  isDragging: boolean;
  onClick: (card: CardType) => void;
  onDragStart: (e: React.DragEvent, card: CardType) => void;
  onDragEnd: () => void;
}

const PRIORITY_COLORS: Record<Priority, string> = {
  high: "#f43f5e",
  medium: "#f59e0b",
  low: "#3f3f46",
};

const PRIORITY_LABELS: Record<Priority, string> = {
  high: "High",
  medium: "Med",
  low: "Low",
};

const ASSIGNEE_COLORS: Record<Assignee, string> = {
  marcus: "#3b82f6",
  bort: "#8b5cf6",
};

const ASSIGNEE_LABELS: Record<Assignee, string> = {
  marcus: "M",
  bort: "B",
};

export function Card({ card, isDragging, onClick, onDragStart, onDragEnd }: CardProps) {
  const priorityColor = PRIORITY_COLORS[card.priority];
  const timeAgo = getTimeAgo(card.updated_at);

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, card)}
      onDragEnd={onDragEnd}
      onClick={() => onClick(card)}
      className="group cursor-pointer rounded-xl"
      style={{
        background: "var(--bg-card)",
        boxShadow: "var(--shadow-card)",
        opacity: isDragging ? 0.4 : 1,
        transform: isDragging ? "scale(0.97)" : "scale(1)",
        border: "1px solid var(--border)",
        overflow: "hidden",
      }}
      onMouseEnter={(e) => {
        if (!isDragging) {
          e.currentTarget.style.background = "var(--bg-card-hover)";
          e.currentTarget.style.boxShadow = "var(--shadow-card-hover)";
          e.currentTarget.style.borderColor = "var(--border-hover)";
          e.currentTarget.style.transform = "translateY(-1px)";
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "var(--bg-card)";
        e.currentTarget.style.boxShadow = "var(--shadow-card)";
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.transform = isDragging ? "scale(0.97)" : "scale(1)";
      }}
    >
      {/* Priority top stripe */}
      <div
        className="h-[3px] w-full"
        style={{ backgroundColor: priorityColor }}
      />

      <div className="px-3.5 pb-3 pt-3">
        <div className="flex items-start justify-between gap-2">
          <h3
            className="text-[13px] font-medium leading-snug"
            style={{ color: "var(--fg)" }}
          >
            {card.title}
          </h3>
          {card.assignee && (
            <div
              className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
              style={{ background: ASSIGNEE_COLORS[card.assignee] }}
              title={card.assignee === "marcus" ? "Marcus" : "Bort"}
            >
              {ASSIGNEE_LABELS[card.assignee]}
            </div>
          )}
        </div>

        {card.description && (
          <p
            className="mt-1.5 line-clamp-2 text-xs leading-relaxed"
            style={{ color: "var(--fg-muted)" }}
          >
            {card.description}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between">
          <span
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
            style={{
              color: priorityColor,
              background: `${priorityColor}15`,
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: priorityColor }}
            />
            {PRIORITY_LABELS[card.priority]}
          </span>
          <span
            className="text-[10px] font-medium tabular-nums"
            style={{ color: "var(--fg-muted)" }}
          >
            {timeAgo}
          </span>
        </div>
      </div>
    </div>
  );
}

function getTimeAgo(dateStr: string): string {
  const date = new Date(dateStr + "Z");
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks < 5) return `${diffWeeks}w ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
