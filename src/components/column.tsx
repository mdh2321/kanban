"use client";

import type { Card as CardType, ColumnId } from "@/lib/types";
import { Card } from "./card";

interface ColumnProps {
  id: ColumnId;
  label: string;
  cards: CardType[];
  isDragOver: boolean;
  draggedCardId: number | null;
  onCardClick: (card: CardType) => void;
  onAddClick: () => void;
  onDragStart: (e: React.DragEvent, card: CardType) => void;
  onDragEnd: () => void;
  onDragOver: (e: React.DragEvent, columnId: ColumnId) => void;
  onDragLeave: (e: React.DragEvent, columnId: ColumnId) => void;
  onDrop: (e: React.DragEvent, columnId: ColumnId) => void;
}

const COLUMN_ACCENT: Record<ColumnId, string> = {
  backlog: "#52525b",
  in_progress: "#3b82f6",
  review: "#f59e0b",
  done: "#10b981",
};

export function Column({
  id,
  label,
  cards,
  isDragOver,
  draggedCardId,
  onCardClick,
  onAddClick,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
  onDrop,
}: ColumnProps) {
  const accent = COLUMN_ACCENT[id];

  return (
    <div
      className="flex flex-col rounded-2xl"
      style={{
        background: isDragOver ? "rgba(59, 130, 246, 0.04)" : "var(--bg-surface)",
        border: isDragOver
          ? "1px solid rgba(59, 130, 246, 0.2)"
          : "1px solid var(--border)",
        minHeight: 300,
      }}
      onDragOver={(e) => onDragOver(e, id)}
      onDragLeave={(e) => onDragLeave(e, id)}
      onDrop={(e) => onDrop(e, id)}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-4 pb-1 pt-4">
        <div className="flex items-center gap-2.5">
          <div
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: accent }}
          />
          <h2
            className="text-[13px] font-semibold uppercase tracking-wider"
            style={{ color: "var(--fg-secondary)" }}
          >
            {label}
          </h2>
          <span
            className="ml-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums"
            style={{
              color: "var(--fg-muted)",
              background: "rgba(255, 255, 255, 0.04)",
            }}
          >
            {cards.length}
          </span>
        </div>
        <button
          onClick={onAddClick}
          className="flex h-6 w-6 items-center justify-center rounded-lg text-base leading-none"
          style={{ color: "var(--fg-muted)" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
            e.currentTarget.style.color = "var(--fg)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--fg-muted)";
          }}
          title={`Add card to ${label}`}
        >
          +
        </button>
      </div>

      {/* Card list */}
      <div className="flex flex-1 flex-col gap-2 px-3 pb-3 pt-2">
        {cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            isDragging={draggedCardId === card.id}
            onClick={onCardClick}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
          />
        ))}
        {cards.length === 0 && (
          <div
            className="flex flex-1 items-center justify-center rounded-xl py-10"
            style={{
              border: isDragOver ? "1px dashed rgba(59, 130, 246, 0.3)" : "1px dashed transparent",
            }}
          >
            <span className="text-xs" style={{ color: "var(--fg-muted)" }}>
              {isDragOver ? "Drop here" : "No cards yet"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
