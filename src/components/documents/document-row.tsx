"use client";

import Link from "next/link";
import type { Document } from "@/lib/types";

interface DocumentRowProps {
  doc: Document;
  isLast: boolean;
  onDelete: () => void;
}

export function DocumentRow({ doc, isLast, onDelete }: DocumentRowProps) {
  const preview = doc.content
    ? doc.content.slice(0, 120).replace(/\n/g, " ") + (doc.content.length > 120 ? "..." : "")
    : "Empty document";

  const updated = new Date(doc.updated_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <div
      className="flex items-center gap-4 px-5 py-3.5"
      style={{
        background: "var(--bg-card)",
        borderBottom: isLast ? "none" : "1px solid var(--border)",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-card-hover)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "var(--bg-card)"; }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--fg-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
        <path d="M9 1H4a1 1 0 00-1 1v12a1 1 0 001 1h8a1 1 0 001-1V5L9 1z" />
        <path d="M9 1v4h4" />
      </svg>
      <Link href={`/documents/${doc.id}`} className="flex-1 min-w-0 no-underline">
        <span className="text-[13px] font-medium" style={{ color: "var(--fg)" }}>
          {doc.title}
        </span>
        <p className="mt-0.5 truncate text-xs" style={{ color: "var(--fg-muted)" }}>
          {preview}
        </p>
      </Link>
      <span className="flex-shrink-0 text-[10px] tabular-nums" style={{ color: "var(--fg-muted)" }}>
        {updated}
      </span>
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(); }}
        className="flex-shrink-0 rounded-lg p-1.5 text-xs"
        style={{ color: "var(--fg-muted)" }}
        onMouseEnter={(e) => { e.currentTarget.style.color = "#f43f5e"; e.currentTarget.style.background = "rgba(244,63,94,0.1)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = "var(--fg-muted)"; e.currentTarget.style.background = "transparent"; }}
        title="Delete document"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M2 4h10M5 4V2.5a.5.5 0 01.5-.5h3a.5.5 0 01.5.5V4M11 4v7.5a1 1 0 01-1 1H4a1 1 0 01-1-1V4" />
        </svg>
      </button>
    </div>
  );
}
