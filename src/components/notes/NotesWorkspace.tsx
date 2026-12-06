"use client";

import React, { useMemo, useState } from "react";
import { FileText, Plus, Trash2 } from "lucide-react";
import type { NoteDomain, QuickNote } from "@/types/domain";
import { cn, formatSeconds } from "@/lib/utils";

interface NotesWorkspaceProps {
  notes: QuickNote[];
  isMobile: boolean;
  onCreateNote: (note: Omit<QuickNote, "id">) => Promise<string>;
  onUpdateNote: (noteId: string, patch: Partial<QuickNote>) => Promise<void>;
  onDeleteNote: (noteId: string) => Promise<void>;
}

const DOMAINS: { id: NoteDomain | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "gamedev", label: "UE 5.8" },
  { id: "money", label: "Money" },
  { id: "daily", label: "Daily" },
  { id: "general", label: "General" },
];

export function NotesWorkspace({
  notes,
  isMobile,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
}: NotesWorkspaceProps) {
  const [filter, setFilter] = useState<NoteDomain | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);

  const filtered = useMemo(
    () => (filter === "all" ? notes : notes.filter((n) => n.domain === filter)),
    [notes, filter]
  );

  const activeNote =
    filtered.find((n) => n.id === selectedId) ?? filtered[0] ?? null;

  const handleNew = async () => {
    const now = new Date().toISOString();
    const id = await onCreateNote({
      title: "Untitled Note",
      contentMd: "",
      domain: filter === "all" ? "general" : filter,
      createdAt: now,
      updatedAt: now,
    });
    setSelectedId(id);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Quick Notes &amp; Captures</h1>
          <p className="text-sm text-ink-secondary">
            Markdown notes tagged by domain — including timestamps pinned straight from UE 5.8
            lessons.
          </p>
        </div>
        <button
          type="button"
          onClick={handleNew}
          className="inline-flex items-center gap-1.5 rounded-control bg-ink-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-gray-800"
        >
          <Plus className="h-4 w-4" />
          New Note
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {DOMAINS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setFilter(d.id)}
            className={cn(
              "rounded-control px-3 py-1 text-xs font-semibold transition",
              filter === d.id
                ? "bg-ink-primary text-white"
                : "border border-border bg-surface text-ink-secondary hover:text-ink-primary"
            )}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className={isMobile ? "space-y-4" : "grid grid-cols-12 gap-5"}>
        <aside
          className={
            isMobile
              ? "rounded-card border border-border bg-surface p-3 shadow-card"
              : "col-span-4 rounded-card border border-border bg-surface p-3 shadow-card"
          }
        >
          {filtered.length === 0 ? (
            <p className="p-4 text-center text-xs text-ink-muted">
              No notes in this filter yet. Click &ldquo;New Note&rdquo; or pin one during a UE 5.8
              video.
            </p>
          ) : (
            <div className="space-y-1.5">
              {filtered.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedId(n.id)}
                  className={cn(
                    "w-full rounded-control border p-2.5 text-left transition",
                    activeNote?.id === n.id
                      ? "border-ink-primary bg-canvas"
                      : "border-transparent hover:bg-canvas"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-ink-primary">
                      {n.title || "Untitled"}
                    </span>
                    <span className="rounded bg-surface-subtle px-1.5 py-0.5 text-[10px] font-medium uppercase text-ink-muted">
                      {n.domain}
                    </span>
                  </div>
                  {n.linkedModuleId ? (
                    <div className="mt-1 font-mono text-[10px] text-accent-learn">
                      {n.linkedModuleId}
                      {typeof n.videoTimestampSec === "number"
                        ? ` @ ${formatSeconds(n.videoTimestampSec)}`
                        : ""}
                    </div>
                  ) : null}
                </button>
              ))}
            </div>
          )}
        </aside>

        <section
          className={
            isMobile
              ? "rounded-card border border-border bg-surface p-4 shadow-card"
              : "col-span-8 rounded-card border border-border bg-surface p-5 shadow-card"
          }
        >
          {activeNote ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => void onUpdateNote(activeNote.id, { title: e.target.value })}
                  className="flex-1 rounded-control border border-border bg-canvas px-3 py-1.5 text-sm font-semibold text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
                />
                <select
                  value={activeNote.domain}
                  onChange={(e) =>
                    void onUpdateNote(activeNote.id, { domain: e.target.value as NoteDomain })
                  }
                  className="rounded-control border border-border-strong bg-canvas px-2.5 py-1.5 text-xs text-ink-primary"
                >
                  <option value="gamedev">UE 5.8</option>
                  <option value="money">Money</option>
                  <option value="daily">Daily</option>
                  <option value="general">General</option>
                </select>
                <button
                  type="button"
                  onClick={() => void onDeleteNote(activeNote.id)}
                  className="rounded-control border border-red-200 bg-accent-danger-soft p-2 text-accent-danger hover:bg-red-100"
                  aria-label="Delete note"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                rows={12}
                value={activeNote.contentMd}
                onChange={(e) =>
                  void onUpdateNote(activeNote.id, { contentMd: e.target.value })
                }
                placeholder="Write Markdown notes, Blueprint ideas, Brain OS hooks, or daily reminders..."
                className="w-full rounded-control border border-border bg-canvas p-3 font-mono text-xs leading-relaxed text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-xs text-ink-muted">
              <FileText className="h-6 w-6" />
              <p className="mt-2">Select or create a note to start writing.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
