"use client";

import { useState, useCallback, useEffect } from "react";
import type { Document } from "@/lib/types";
import { getDocuments, createDocument, deleteDocument } from "@/app/actions/documents";
import { DocumentRow } from "./document-row";
import { PageHeader } from "@/components/layout/page-header";

export function DocumentList() {
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const refresh = useCallback(async () => {
    const data = await getDocuments();
    setDocs(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    await createDocument({ title: newTitle, content: "" });
    setNewTitle("");
    setShowCreate(false);
    refresh();
  };

  const handleDelete = async (id: number) => {
    await deleteDocument(id);
    refresh();
  };

  return (
    <>
      <PageHeader
        title="Documents"
        action={
          <button
            onClick={() => setShowCreate(true)}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)" }}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
          >
            + New Document
          </button>
        }
      />

      <div className="flex-1 overflow-auto px-8 py-6">
        {showCreate && (
          <div
            className="mb-6 flex items-center gap-3 rounded-xl px-4 py-3"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
          >
            <input
              autoFocus
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreate();
                if (e.key === "Escape") { setShowCreate(false); setNewTitle(""); }
              }}
              className="flex-1 rounded-lg px-3 py-2 text-sm outline-none"
              style={{ background: "var(--bg-input)", border: "1px solid var(--border)", color: "var(--fg)" }}
              placeholder="Document title..."
            />
            <button
              onClick={handleCreate}
              disabled={!newTitle.trim()}
              className="rounded-lg px-4 py-2 text-xs font-semibold text-white disabled:opacity-30"
              style={{ background: "linear-gradient(135deg, #3b82f6, #2563eb)" }}
            >
              Create
            </button>
            <button
              onClick={() => { setShowCreate(false); setNewTitle(""); }}
              className="rounded-lg px-3 py-2 text-xs"
              style={{ color: "var(--fg-muted)" }}
            >
              Cancel
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div
              className="h-6 w-6 animate-spin rounded-full border-2 border-t-transparent"
              style={{ borderColor: "var(--fg-muted)", borderTopColor: "transparent" }}
            />
          </div>
        ) : docs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <span className="text-sm" style={{ color: "var(--fg-muted)" }}>No documents yet</span>
            <span className="mt-1 text-xs" style={{ color: "var(--fg-muted)" }}>Create one or let Bort generate content</span>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl" style={{ border: "1px solid var(--border)" }}>
            {docs.map((doc, i) => (
              <DocumentRow
                key={doc.id}
                doc={doc}
                isLast={i === docs.length - 1}
                onDelete={() => handleDelete(doc.id)}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
