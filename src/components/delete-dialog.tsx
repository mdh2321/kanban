"use client";

import { useRef, useEffect } from "react";

interface DeleteDialogProps {
  cardTitle: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteDialog({ cardTitle, onConfirm, onCancel }: DeleteDialogProps) {
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto pt-[20vh]"
      style={{ background: "var(--bg-overlay)", backdropFilter: "blur(6px)" }}
      onClick={(e) => e.target === backdropRef.current && onCancel()}
    >
      <div
        className="w-full max-w-sm rounded-2xl px-6 pb-5 pt-6"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border)",
          boxShadow: "var(--shadow-dialog)",
        }}
      >
        <h2 className="text-sm font-semibold" style={{ color: "var(--fg)" }}>
          Delete card
        </h2>
        <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--fg-muted)" }}>
          Are you sure you want to delete &ldquo;{cardTitle}&rdquo;? This can&apos;t be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onCancel}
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
            onClick={onConfirm}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-white"
            style={{ background: "#f43f5e" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#e11d48";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "#f43f5e";
            }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
