"use client";

import { useState, useCallback, useEffect } from "react";
import type { Card as CardType, ColumnId } from "@/lib/types";
import { COLUMNS } from "@/lib/types";
import { Column } from "./column";
import { CardDialog } from "./card-dialog";
import { DeleteDialog } from "./delete-dialog";
import {
  getCards,
  createCard,
  updateCard,
  deleteCard,
  moveCard,
} from "@/app/actions/cards";

export function Board() {
  const [cards, setCards] = useState<CardType[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogState, setDialogState] = useState<
    | { mode: "closed" }
    | { mode: "create"; column: ColumnId }
    | { mode: "edit"; card: CardType }
  >({ mode: "closed" });
  const [deleteState, setDeleteState] = useState<CardType | null>(null);
  const [draggedCard, setDraggedCard] = useState<CardType | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<ColumnId | null>(null);

  const refresh = useCallback(async () => {
    const data = await getCards();
    setCards(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleCreate = async (data: {
    title: string;
    description: string;
    column: ColumnId;
    priority: "low" | "medium" | "high";
    assignee: "marcus" | "bort" | null;
  }) => {
    await createCard(data);
    setDialogState({ mode: "closed" });
    refresh();
  };

  const handleUpdate = async (data: {
    title: string;
    description: string;
    column: ColumnId;
    priority: "low" | "medium" | "high";
    assignee: "marcus" | "bort" | null;
  }) => {
    if (dialogState.mode !== "edit") return;
    await updateCard(dialogState.card.id, data);
    setDialogState({ mode: "closed" });
    refresh();
  };

  const handleDelete = async () => {
    if (!deleteState) return;
    await deleteCard(deleteState.id);
    setDeleteState(null);
    setDialogState({ mode: "closed" });
    refresh();
  };

  const handleDragStart = (e: React.DragEvent, card: CardType) => {
    setDraggedCard(card);
    e.dataTransfer.effectAllowed = "move";
    requestAnimationFrame(() => {
      document.body.classList.add("dragging");
    });
  };

  const handleDragEnd = () => {
    setDraggedCard(null);
    setDragOverColumn(null);
    document.body.classList.remove("dragging");
  };

  const handleDragOver = (e: React.DragEvent, columnId: ColumnId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverColumn !== columnId) {
      setDragOverColumn(columnId);
    }
  };

  const handleDragLeave = (e: React.DragEvent, columnId: ColumnId) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const { clientX, clientY } = e;
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      if (dragOverColumn === columnId) {
        setDragOverColumn(null);
      }
    }
  };

  const handleDrop = async (e: React.DragEvent, targetColumn: ColumnId) => {
    e.preventDefault();
    setDragOverColumn(null);
    document.body.classList.remove("dragging");

    if (!draggedCard || draggedCard.column === targetColumn) {
      setDraggedCard(null);
      return;
    }
    setCards((prev) =>
      prev.map((c) =>
        c.id === draggedCard.id ? { ...c, column: targetColumn } : c
      )
    );
    setDraggedCard(null);
    await moveCard(draggedCard.id, targetColumn);
    refresh();
  };

  const getColumnCards = (columnId: ColumnId) =>
    cards
      .filter((c) => c.column === columnId)
      .sort((a, b) => a.position - b.position);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div
            className="h-6 w-6 animate-spin rounded-full border-2 border-t-transparent"
            style={{ borderColor: "var(--fg-muted)", borderTopColor: "transparent" }}
          />
          <span className="text-sm" style={{ color: "var(--fg-muted)" }}>
            Loading board...
          </span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {COLUMNS.map((col) => (
          <Column
            key={col.id}
            id={col.id}
            label={col.label}
            cards={getColumnCards(col.id)}
            isDragOver={dragOverColumn === col.id}
            draggedCardId={draggedCard?.id ?? null}
            onCardClick={(card) => setDialogState({ mode: "edit", card })}
            onAddClick={() => setDialogState({ mode: "create", column: col.id })}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          />
        ))}
      </div>

      {dialogState.mode === "create" && (
        <CardDialog
          card={null}
          defaultColumn={dialogState.column}
          onSave={handleCreate}
          onClose={() => setDialogState({ mode: "closed" })}
        />
      )}

      {dialogState.mode === "edit" && (
        <CardDialog
          card={dialogState.card}
          onSave={handleUpdate}
          onDelete={() => setDeleteState(dialogState.card)}
          onClose={() => setDialogState({ mode: "closed" })}
        />
      )}

      {deleteState && (
        <DeleteDialog
          cardTitle={deleteState.title}
          onConfirm={handleDelete}
          onCancel={() => setDeleteState(null)}
        />
      )}
    </>
  );
}
