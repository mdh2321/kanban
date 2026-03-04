"use client";

import { useState, useEffect, useRef } from "react";
import type { Card, ColumnId, Priority, Assignee } from "@/lib/types";
import { COLUMNS } from "@/lib/types";

interface CardDialogProps {
  card: Card | null;
  defaultColumn?: ColumnId;
  onSave: (data: {
    title: string;
    description: string;
    column: ColumnId;
    priority: Priority;
    assignee: Assignee | null;
  }) => void;
  onDelete?: () => void;
  onClose: () => void;
}

const PRIORITY_OPTIONS: { value: Priority; label: string; color: string }[] = [
  { value: "low", label: "Low", color: "#3f3f46" },
  { value: "medium", label: "Medium", color: "#f59e0b" },
  { value: "high", label: "High", color: "#f43f5e" },
];

const ASSIGNEE_OPTIONS: { value: Assignee | null; label: string; color: string }[] = [
  { value: null, label: "None", color: "#52525b" },
  { value: "marcus", label: "Marcus", color: "#3b82f6" },
  { value: "bort", label: "Bort", color: "#8b5cf6" },
];

export function CardDialog({
  card,
  defaultColumn = "backlog",
  onSave,
  onDelete,
  onClose,
}: CardDialogProps) {
  const [title, setTitle] = useState(card?.title ?? "");
  const [description, setDescription] = useState(card?.description ?? "");
  const [column, setColumn] = useState<ColumnId>(card?.column ?? defaultColumn);
  const [priority, setPriority] = useState<Priority>(card?.priority ?? "medium");
  const [assignee, setAssignee] = useState<Assignee | null>(card?.assignee ?? null);
  const titleRef = useRef<HTMLInputElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ title, description, column, priority, assignee });
  };

  const inputStyle = {
    background: "var(--bg-input)",
    border: "1px solid var(--border)",
    color: "var(--fg)",
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto pt-[12vh]"
      style={{ background: "var(--bg-overlay)", backdropFilter: "blur(6px)" }}
      onClick={(e) => e.target === backdropRef.current && onClose()}
    >
      <div
        className="w-full max-w-lg rounded-2xl p-0"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border)",
          boxShadow: "var(--shadow-dialog)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <h2 className="text-sm font-semibold" style={{ color: "var(--fg)" }}>
            {card ? "Edit Card" : "New Card"}
          </h2>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-sm"
            style={{ color: "var(--fg-muted)" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.06)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            &times;
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 px-6 py-5">
          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--fg-muted)" }}>
              Title
            </label>
            <input
              ref={titleRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl px-3.5 py-2.5 text-sm outline-none"
              style={inputStyle}
              onFocus={(e) => { e.currentTarget.style.borderColor = "var(--border-focus)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
              placeholder="What needs to be done?"
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--fg-muted)" }}>
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="resize-none rounded-xl px-3.5 py-2.5 text-sm leading-relaxed outline-none"
              style={inputStyle}
              onFocus={(e) => { e.currentTarget.style.borderColor = "var(--border-focus)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
              placeholder="Add more details..."
            />
          </div>

          {/* Column & Priority side by side */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--fg-muted)" }}>
                Column
              </label>
              <select
                value={column}
                onChange={(e) => setColumn(e.target.value as ColumnId)}
                className="rounded-xl px-3.5 py-2.5 text-sm outline-none"
                style={inputStyle}
                onFocus={(e) => { e.currentTarget.style.borderColor = "var(--border-focus)"; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
              >
                {COLUMNS.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--fg-muted)" }}>
                Priority
              </label>
              <div className="flex gap-1.5">
                {PRIORITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPriority(opt.value)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-medium"
                    style={{
                      background:
                        priority === opt.value
                          ? `${opt.color}20`
                          : "var(--bg-input)",
                      border:
                        priority === opt.value
                          ? `1px solid ${opt.color}40`
                          : "1px solid var(--border)",
                      color:
                        priority === opt.value ? opt.color : "var(--fg-muted)",
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: opt.color }}
                    />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Assignee */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--fg-muted)" }}>
              Assignee
            </label>
            <div className="flex gap-1.5">
              {ASSIGNEE_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setAssignee(opt.value)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-medium"
                  style={{
                    background:
                      assignee === opt.value
                        ? `${opt.color}20`
                        : "var(--bg-input)",
                    border:
                      assignee === opt.value
                        ? `1px solid ${opt.color}40`
                        : "1px solid var(--border)",
                    color:
                      assignee === opt.value ? opt.color : "var(--fg-muted)",
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: opt.color }}
                  />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div
            className="flex items-center justify-between pt-2"
            style={{ borderTop: "1px solid var(--border)" }}
          >
            <div>
              {card && onDelete && (
                <button
                  type="button"
                  onClick={onDelete}
                  className="rounded-xl px-3.5 py-2 text-xs font-medium"
                  style={{ color: "#f43f5e" }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(244, 63, 94, 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  Delete card
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2 text-xs font-medium"
                style={{ color: "var(--fg-muted)" }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.04)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!title.trim()}
                className="rounded-xl px-5 py-2 text-xs font-semibold text-white disabled:opacity-30"
                style={{
                  background: "linear-gradient(135deg, #3b82f6, #2563eb)",
                }}
                onMouseEnter={(e) => {
                  if (title.trim()) e.currentTarget.style.opacity = "0.9";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = "1";
                }}
              >
                {card ? "Save changes" : "Create card"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
