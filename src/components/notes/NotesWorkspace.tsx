"use client";

import React, { useMemo, useRef, useState } from "react";
import { Cloud, FileText, Image as ImageIcon, Plus, Trash2, Upload, X } from "lucide-react";
import type { NoteDomain, QuickNote } from "@/types/domain";
import { compressImageFileToDataUrl } from "@/lib/image-compress";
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
  { id: "money", label: "Task Hub" },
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

  // Quick Image Capture modal/drawer state
  const [captureOpen, setCaptureOpen] = useState(false);
  const [capTitle, setCapTitle] = useState("");
  const [capDescription, setCapDescription] = useState("");
  const [capDomain, setCapDomain] = useState<NoteDomain>("general");
  const [capImageUrl, setCapImageUrl] = useState<string | null>(null);
  const [capBusy, setCapBusy] = useState(false);
  const [capError, setCapError] = useState<string | null>(null);

  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(
    () => (filter === "all" ? notes : notes.filter((n) => n.domain === filter)),
    [notes, filter]
  );

  const activeNote = filtered.find((n) => n.id === selectedId) ?? filtered[0] ?? null;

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

  const handleSelectCaptureImage = async (file: File | null | undefined) => {
    if (!file) return;
    setCapError(null);
    setCapBusy(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setCapImageUrl(dataUrl);
      if (!capTitle.trim()) {
        const cleanName = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
        setCapTitle(cleanName || "Image Capture");
      }
    } catch (err) {
      setCapError(err instanceof Error ? err.message : "Could not process image.");
    } finally {
      setCapBusy(false);
    }
  };

  const handleSaveImageCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!capTitle.trim() && !capImageUrl) return;
    setCapBusy(true);
    setCapError(null);
    try {
      const now = new Date().toISOString();
      const id = await onCreateNote({
        title: capTitle.trim() || "Image Capture",
        contentMd: capDescription.trim(),
        domain: capDomain,
        imageDataUrl: capImageUrl ?? undefined,
        createdAt: now,
        updatedAt: now,
      });
      setSelectedId(id);
      setCapTitle("");
      setCapDescription("");
      setCapImageUrl(null);
      setCaptureOpen(false);
    } catch (err) {
      setCapError(err instanceof Error ? err.message : "Failed to save image capture to cloud.");
    } finally {
      setCapBusy(false);
    }
  };

  const handleAttachToActiveNote = async (file: File | null | undefined) => {
    if (!file || !activeNote) return;
    setCapError(null);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      await onUpdateNote(activeNote.id, { imageDataUrl: dataUrl });
    } catch (err) {
      setCapError(err instanceof Error ? err.message : "Could not attach image.");
    }
  };

  const handlePasteInEditor = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          if (captureOpen) {
            void handleSelectCaptureImage(file);
          } else if (activeNote) {
            void handleAttachToActiveNote(file);
          }
          return;
        }
      }
    }
  };

  return (
    <div className="space-y-4" onPaste={handlePasteInEditor}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-ink-primary">Quick Notes &amp; Captures</h1>
            <span className="inline-flex items-center gap-1 rounded-control border border-border bg-surface px-2 py-0.5 font-mono text-[10px] text-ink-secondary">
              <Cloud className="h-3 w-3 text-accent-physical" />
              PC &amp; Mobile Synced
            </span>
          </div>
          <p className="text-xs text-ink-secondary sm:text-sm">
            Notes, UE 5.8 timestamp pins, and cloud-synced image captures with title &amp;
            description.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCapDomain(filter === "all" ? "general" : filter);
              setCaptureOpen((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 rounded-control border border-border-strong bg-surface px-3 py-2 text-xs font-semibold text-ink-primary hover:bg-surface-subtle"
          >
            <ImageIcon className="h-4 w-4 text-accent-learn" />
            {captureOpen ? "Close Upload" : "Capture Image"}
          </button>
          <button
            type="button"
            onClick={handleNew}
            className="inline-flex items-center gap-1.5 rounded-control bg-ink-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
          >
            <Plus className="h-4 w-4" />
            New Note
          </button>
        </div>
      </div>

      {/* Quick Image Capture Composer (Title + Description + Image Synced to Cloud) */}
      {captureOpen ? (
        <form
          onSubmit={handleSaveImageCapture}
          className="space-y-3 rounded-card border border-border-strong bg-surface p-4 shadow-card"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-ink-primary">
              Upload Image Capture (Syncs Automatically to PC &amp; Mobile)
            </span>
            <button
              type="button"
              onClick={() => setCaptureOpen(false)}
              className="rounded p-1 text-ink-muted hover:text-ink-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-control border border-dashed border-border-strong bg-canvas p-3 text-center hover:border-ink-primary">
                {capImageUrl ? (
                  <img
                    src={capImageUrl}
                    alt="Capture preview"
                    className="max-h-48 w-full rounded object-contain"
                  />
                ) : (
                  <>
                    <Upload className="h-5 w-5 text-ink-muted" />
                    <span className="mt-2 text-xs font-medium text-ink-primary">
                      Tap to upload image or paste screenshot (Ctrl+V)
                    </span>
                    <span className="mt-0.5 text-[11px] text-ink-muted">
                      Auto-compressed for fast PC ↔ Android cloud sync
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleSelectCaptureImage(e.target.files?.[0])}
                  className="hidden"
                />
              </label>
            </div>

            <div className="space-y-2.5 md:col-span-7">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <label className="block text-xs font-medium text-ink-secondary sm:col-span-2">
                  Title *
                  <input
                    type="text"
                    required
                    value={capTitle}
                    onChange={(e) => setCapTitle(e.target.value)}
                    placeholder="e.g., Blueprint node layout, UI reference, physique check..."
                    className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-3 py-1.5 text-sm text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
                  />
                </label>
                <label className="block text-xs font-medium text-ink-secondary">
                  Domain
                  <select
                    value={capDomain}
                    onChange={(e) => setCapDomain(e.target.value as NoteDomain)}
                    className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-2.5 py-1.5 text-xs text-ink-primary"
                  >
                    <option value="general">General</option>
                    <option value="gamedev">UE 5.8</option>
                    <option value="money">Task Hub</option>
                    <option value="daily">Daily</option>
                  </select>
                </label>
              </div>

              <label className="block text-xs font-medium text-ink-secondary">
                Description
                <textarea
                  rows={4}
                  value={capDescription}
                  onChange={(e) => setCapDescription(e.target.value)}
                  placeholder="Add context, explanation, or notes about this image..."
                  className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-3 py-2 text-xs text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
                />
              </label>

              {capError ? (
                <p className="text-xs font-medium text-accent-danger">{capError}</p>
              ) : null}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCaptureOpen(false)}
                  className="rounded-control border border-border px-3 py-1.5 text-xs font-semibold text-ink-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={capBusy || (!capTitle.trim() && !capImageUrl)}
                  className="inline-flex items-center gap-1.5 rounded-control bg-ink-primary px-4 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-50"
                >
                  <Cloud className="h-3.5 w-3.5" />
                  {capBusy ? "Syncing..." : "Save & Sync Capture"}
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : null}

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
              No captures in this filter yet. Click &ldquo;Capture Image&rdquo;, &ldquo;New
              Note&rdquo;, or pin a timestamp during a UE 5.8 lesson.
            </p>
          ) : (
            <div className="space-y-1.5">
              {filtered.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedId(n.id)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-control border p-2 text-left transition",
                    activeNote?.id === n.id
                      ? "border-ink-primary bg-canvas"
                      : "border-transparent hover:bg-canvas"
                  )}
                >
                  {n.imageDataUrl ? (
                    <img
                      src={n.imageDataUrl}
                      alt=""
                      className="h-10 w-10 shrink-0 rounded object-cover"
                    />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-ink-primary">
                        {n.title || "Untitled"}
                      </span>
                      <span className="shrink-0 rounded bg-surface-subtle px-1.5 py-0.5 text-[10px] font-medium uppercase text-ink-muted">
                        {n.domain === "money" ? "task hub" : n.domain}
                      </span>
                    </div>
                    {n.linkedModuleId ? (
                      <div className="mt-0.5 font-mono text-[10px] text-accent-learn">
                        {n.linkedModuleId}
                        {typeof n.videoTimestampSec === "number"
                          ? ` @ ${formatSeconds(n.videoTimestampSec)}`
                          : ""}
                      </div>
                    ) : n.contentMd ? (
                      <p className="mt-0.5 truncate text-[11px] text-ink-muted">{n.contentMd}</p>
                    ) : null}
                  </div>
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => void onUpdateNote(activeNote.id, { title: e.target.value })}
                  className="min-w-[160px] flex-1 rounded-control border border-border bg-canvas px-3 py-1.5 text-sm font-semibold text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
                />
                <div className="flex items-center gap-1.5">
                  <select
                    value={activeNote.domain}
                    onChange={(e) =>
                      void onUpdateNote(activeNote.id, { domain: e.target.value as NoteDomain })
                    }
                    className="rounded-control border border-border-strong bg-canvas px-2.5 py-1.5 text-xs text-ink-primary"
                  >
                    <option value="gamedev">UE 5.8</option>
                    <option value="money">Task Hub</option>
                    <option value="daily">Daily</option>
                    <option value="general">General</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => replaceInputRef.current?.click()}
                    title="Attach or replace image"
                    className="inline-flex items-center gap-1 rounded-control border border-border-strong bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-primary hover:bg-surface-subtle"
                  >
                    <ImageIcon className="h-3.5 w-3.5 text-accent-learn" />
                    <span className="hidden sm:inline">
                      {activeNote.imageDataUrl ? "Replace" : "Add Image"}
                    </span>
                  </button>
                  <input
                    ref={replaceInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleAttachToActiveNote(e.target.files?.[0])}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => void onDeleteNote(activeNote.id)}
                    className="rounded-control border border-red-200 bg-accent-danger-soft p-2 text-accent-danger hover:bg-red-100"
                    aria-label="Delete note"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {activeNote.imageDataUrl ? (
                <div className="relative overflow-hidden rounded-control border border-border bg-canvas p-2">
                  <img
                    src={activeNote.imageDataUrl}
                    alt={activeNote.title}
                    onClick={() => setLightboxUrl(activeNote.imageDataUrl ?? null)}
                    className="max-h-80 w-full cursor-zoom-in rounded object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => void onUpdateNote(activeNote.id, { imageDataUrl: "" })}
                    className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-control bg-ink-primary/80 px-2 py-1 text-[11px] font-medium text-white hover:bg-ink-primary"
                  >
                    <X className="h-3 w-3" />
                    Remove
                  </button>
                </div>
              ) : null}

              <textarea
                rows={10}
                value={activeNote.contentMd}
                onChange={(e) => void onUpdateNote(activeNote.id, { contentMd: e.target.value })}
                placeholder="Write description, Markdown notes, or paste a screenshot (Ctrl+V)..."
                className="w-full rounded-control border border-border bg-canvas p-3 font-mono text-xs leading-relaxed text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-xs text-ink-muted">
              <FileText className="h-6 w-6" />
              <p className="mt-2">Select a note, or click Capture Image / New Note above.</p>
            </div>
          )}
        </section>
      </div>

      {/* Fullscreen Image Lightbox */}
      {lightboxUrl ? (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/90 p-4 backdrop-blur-sm"
        >
          <img
            src={lightboxUrl}
            alt="Full capture"
            className="max-h-[90vh] max-w-[92vw] rounded-card object-contain shadow-modal"
          />
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            aria-label="Close image preview"
            className="fixed right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
