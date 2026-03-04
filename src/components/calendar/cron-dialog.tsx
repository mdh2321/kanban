"use client";

import { useState, useEffect, useRef } from "react";
import type { CronJob, CronJobStatus } from "@/lib/types";

interface CronDialogProps {
  job: CronJob | null;
  onSave: (data: { name: string; description: string; schedule: string; status: CronJobStatus }) => void;
  onDelete?: () => void;
  onClose: () => void;
}

const STATUS_OPTIONS: { value: CronJobStatus; label: string; color: string }[] = [
  { value: "active", label: "Active", color: "#10b981" },
  { value: "paused", label: "Paused", color: "#f59e0b" },
];

export function CronDialog({ job, onSave, onDelete, onClose }: CronDialogProps) {
  const [name, setName] = useState(job?.name ?? "");
  const [description, setDescription] = useState(job?.description ?? "");
  const [schedule, setSchedule] = useState(job?.schedule ?? "");
  const [status, setStatus] = useState<CronJobStatus>(job?.status ?? "active");
  const nameRef = useRef<HTMLInputElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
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
    if (!name.trim() || !schedule.trim()) return;
    onSave({ name, description, schedule, status });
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
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <h2 className="text-sm font-semibold" style={{ color: "var(--fg)" }}>
            {job ? "Edit Cron Job" : "New Cron Job"}
          </h2>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-sm"
            style={{ color: "var(--fg-muted)" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 px-6 py-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--fg-muted)" }}>Name</label>
            <input
              ref={nameRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl px-3.5 py-2.5 text-sm outline-none"
              style={inputStyle}
              onFocus={(e) => { e.currentTarget.style.borderColor = "var(--border-focus)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
              placeholder="Job name"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--fg-muted)" }}>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="resize-none rounded-xl px-3.5 py-2.5 text-sm leading-relaxed outline-none"
              style={inputStyle}
              onFocus={(e) => { e.currentTarget.style.borderColor = "var(--border-focus)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
              placeholder="What does this job do?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--fg-muted)" }}>Schedule</label>
              <input
                type="text"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                className="rounded-xl px-3.5 py-2.5 font-mono text-sm outline-none"
                style={inputStyle}
                onFocus={(e) => { e.currentTarget.style.borderColor = "var(--border-focus)"; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
                placeholder="*/5 * * * *"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--fg-muted)" }}>Status</label>
              <div className="flex gap-1.5">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-medium"
                    style={{
                      background: status === opt.value ? `${opt.color}20` : "var(--bg-input)",
                      border: status === opt.value ? `1px solid ${opt.color}40` : "1px solid var(--border)",
                      color: status === opt.value ? opt.color : "var(--fg-muted)",
                    }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: opt.color }} />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2" style={{ borderTop: "1px solid var(--border)" }}>
            <div>
              {job && onDelete && (
                <button
                  type="button"
                  onClick={onDelete}
                  className="rounded-xl px-3.5 py-2 text-xs font-medium"
                  style={{ color: "#f43f5e" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(244, 63, 94, 0.1)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                >
                  Delete job
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2 text-xs font-medium"
                style={{ color: "var(--fg-muted)" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255, 255, 255, 0.04)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!name.trim() || !schedule.trim()}
                className="rounded-xl px-5 py-2 text-xs font-semibold text-white disabled:opacity-30"
                style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)" }}
              >
                {job ? "Save changes" : "Create job"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
