"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { Document } from "@/lib/types";
import { getDocument, updateDocument } from "@/app/actions/documents";

interface DocumentViewerProps {
  id: number;
}

export function DocumentViewer({ id }: DocumentViewerProps) {
  const [doc, setDoc] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");

  useEffect(() => {
    (async () => {
      const data = await getDocument(id);
      setDoc(data);
      if (data) {
        setContent(data.content ?? "");
        setTitle(data.title);
      }
      setLoading(false);
    })();
  }, [id]);

  const handleSave = async () => {
    await updateDocument(id, { title, content });
    const updated = await getDocument(id);
    setDoc(updated);
    setEditing(false);
  };

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div
          className="h-6 w-6 animate-spin rounded-full border-2 border-t-transparent"
          style={{ borderColor: "var(--fg-muted)", borderTopColor: "transparent" }}
        />
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <span className="text-sm" style={{ color: "var(--fg-muted)" }}>Document not found</span>
        <Link href="/documents" className="text-xs font-medium" style={{ color: "var(--accent)" }}>
          Back to documents
        </Link>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <div
        className="flex items-center justify-between px-8 py-5"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-3">
          <Link
            href="/documents"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-sm no-underline"
            style={{ color: "var(--fg-muted)" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
          >
            &larr;
          </Link>
          {editing ? (
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-lg px-2 py-1 text-lg font-semibold outline-none"
              style={{ background: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--fg)" }}
            />
          ) : (
            <h1 className="text-lg font-semibold" style={{ color: "var(--fg)" }}>{doc.title}</h1>
          )}
        </div>
        <div className="flex gap-2">
          {editing ? (
            <>
              <button
                onClick={() => { setEditing(false); setContent(doc.content ?? ""); setTitle(doc.title); }}
                className="rounded-xl px-4 py-2 text-xs font-medium"
                style={{ color: "var(--fg-muted)" }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-white"
                style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)" }}
              >
                Save
              </button>
            </>
          ) : (
            <button
              onClick={() => setEditing(true)}
              className="rounded-xl px-4 py-2 text-xs font-medium"
              style={{ color: "var(--fg-secondary)", border: "1px solid var(--border)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
            >
              Edit
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto px-8 py-6">
        <div className="mx-auto max-w-3xl">
          {editing ? (
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="h-[calc(100vh-200px)] w-full resize-none rounded-xl p-4 font-mono text-sm leading-relaxed outline-none"
              style={{
                background: "var(--bg-input)",
                border: "1px solid var(--border)",
                color: "var(--fg)",
              }}
            />
          ) : (
            <div
              className="whitespace-pre-wrap text-sm leading-relaxed"
              style={{ color: "var(--fg-secondary)" }}
            >
              {doc.content || (
                <span style={{ color: "var(--fg-muted)", fontStyle: "italic" }}>
                  No content yet
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
