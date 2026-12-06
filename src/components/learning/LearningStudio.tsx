"use client";

import React, { useMemo, useState, useCallback } from "react";
import { CheckCircle2, Film, Lock, PlayCircle, RefreshCw } from "lucide-react";
import { UE58_LEARNING_LEVELS, UE58_LEARNING_MODULES } from "@/data/ue58-curriculum";
import type { LearningModuleProgress } from "@/types/domain";
import { YouTubeStrictPlayer } from "@/components/learning/YouTubeStrictPlayer";
import { VerificationPanel } from "@/components/learning/VerificationPanel";
import { cn, extractYouTubeVideoId, formatSeconds } from "@/lib/utils";

interface LearningStudioProps {
  progressMap: Record<string, LearningModuleProgress>;
  isMobile: boolean;
  localVerifierUrl: string;
  localVerifierOnline: boolean;
  onUpsertProgress: (moduleId: string, patch: Partial<LearningModuleProgress>) => Promise<void>;
  onCreateTimestampNote: (moduleId: string, moduleTitle: string, timestampSec: number) => Promise<void>;
}

export function LearningStudio({
  progressMap,
  isMobile,
  localVerifierUrl,
  localVerifierOnline,
  onUpsertProgress,
  onCreateTimestampNote,
}: LearningStudioProps) {
  const [selectedModuleId, setSelectedModuleId] = useState<string>(UE58_LEARNING_MODULES[0].id);
  const [customVideoOverrides, setCustomVideoOverrides] = useState<Record<string, string>>({});
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [swapFeedback, setSwapFeedback] = useState<string | null>(null);

  // Determine unlocked modules sequentially: Module 0 is always unlocked; Module N unlocks when N-1 is verified
  const unlockedIds = useMemo(() => {
    const set = new Set<string>();
    for (let i = 0; i < UE58_LEARNING_MODULES.length; i++) {
      const mod = UE58_LEARNING_MODULES[i];
      if (i === 0) {
        set.add(mod.id);
      } else {
        const prev = UE58_LEARNING_MODULES[i - 1];
        if (progressMap[prev.id]?.status === "verified") {
          set.add(mod.id);
        }
      }
    }
    return set;
  }, [progressMap]);

  const activeModule = useMemo(
    () =>
      UE58_LEARNING_MODULES.find((m) => m.id === selectedModuleId) ?? UE58_LEARNING_MODULES[0],
    [selectedModuleId]
  );

  const activeProgress = progressMap[activeModule.id];
  const activeVideoId = customVideoOverrides[activeModule.id] ?? activeModule.youtubeVideoId;

  const handleProgressSync = useCallback(
    (maxWatchedSec: number, watchPct: number, segmentCompleted: boolean) => {
      const prevStatus = activeProgress?.status;
      const nextStatus =
        prevStatus === "verified"
          ? "verified"
          : segmentCompleted
            ? "verifying"
            : "watching";

      void onUpsertProgress(activeModule.id, {
        maxWatchedSec,
        watchPct,
        status: nextStatus,
        startedAt: activeProgress?.startedAt ?? new Date().toISOString(),
        inAppPassed: activeProgress?.inAppPassed ?? false,
        localCheckPassed: activeProgress?.localCheckPassed ?? false,
      });
    },
    [activeModule.id, activeProgress, onUpsertProgress]
  );

  const handleSwapVideo = (e: React.FormEvent) => {
    e.preventDefault();
    const extracted = extractYouTubeVideoId(videoUrlInput);
    if (!extracted) {
      setSwapFeedback("Invalid YouTube URL or 11-character video ID.");
      return;
    }
    setCustomVideoOverrides((prev) => ({ ...prev, [activeModule.id]: extracted }));
    setVideoUrlInput("");
    setSwapFeedback(`Loaded YouTube video ${extracted} for this module.`);
  };

  const verifiedCount = UE58_LEARNING_MODULES.filter(
    (m) => progressMap[m.id]?.status === "verified"
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">
            Solo Game Developer Roadmap — Unreal Engine 5.8.4
          </h1>
          <p className="text-sm text-ink-secondary">
            Complete multi-discipline mastery: Engine, Gameplay, Environments, 3D/VFX, Audio/Music,
            Packaging &amp; Indie Business. No skipping forward; verify each task to unlock next.
          </p>
        </div>
        <div className="rounded-control border border-indigo-200 bg-accent-learn-soft px-3 py-1.5 font-mono text-xs font-semibold text-accent-learn">
          Progress: {verifiedCount} / {UE58_LEARNING_MODULES.length} Modules Verified
        </div>
      </div>

      {/* Multi-Level Track Selector Ribbon (L0 -> L6) */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {UE58_LEARNING_LEVELS.map((lvl) => {
          const mods = UE58_LEARNING_MODULES.filter((m) => m.levelId === lvl.id);
          const isCurrentLevel = activeModule.levelId === lvl.id;
          const allDone = mods.every((m) => progressMap[m.id]?.status === "verified");
          const anyUnlocked = mods.some((m) => unlockedIds.has(m.id));
          return (
            <button
              key={lvl.id}
              type="button"
              disabled={!anyUnlocked}
              onClick={() => {
                if (mods[0]) setSelectedModuleId(mods[0].id);
              }}
              className={cn(
                "shrink-0 rounded-control border px-3 py-2 text-left transition",
                isCurrentLevel
                  ? "border-accent-learn bg-accent-learn-soft text-accent-learn"
                  : anyUnlocked
                    ? "border-border bg-surface text-ink-primary hover:border-border-strong"
                    : "cursor-not-allowed border-border bg-surface-subtle text-ink-muted opacity-70"
              )}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                {allDone ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-accent-money" />
                ) : !anyUnlocked ? (
                  <Lock className="h-3.5 w-3.5" />
                ) : (
                  <PlayCircle className="h-3.5 w-3.5" />
                )}
                {lvl.id}
              </div>
              <div className="mt-0.5 text-[11px] opacity-85">
                {lvl.title.replace(/^Level \d+ — /, "")}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Studio Split: 65% Video + Modules / 35% Dual Verification */}
      <div className={isMobile ? "space-y-5" : "grid grid-cols-12 gap-5"}>
        <div className={isMobile ? "space-y-4" : "col-span-8 space-y-4"}>
          <YouTubeStrictPlayer
            moduleId={activeModule.id}
            videoId={activeVideoId}
            startSec={activeModule.startSec}
            endSec={activeModule.endSec}
            initialMaxWatchedSec={activeProgress?.maxWatchedSec ?? activeModule.startSec}
            onProgressSync={handleProgressSync}
            onPinNoteAtTimestamp={(sec) =>
              void onCreateTimestampNote(activeModule.id, activeModule.title, sec)
            }
          />

          {/* Active Module Brief + Custom YouTube URL Swapper */}
          <div className="rounded-card border border-border bg-surface p-4 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-control bg-surface-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-secondary">
                {activeModule.id} • {activeModule.pillar} • Chapter{" "}
                {formatSeconds(activeModule.startSec)} – {formatSeconds(activeModule.endSec)}
              </span>
              <span className="text-xs text-ink-muted">{activeModule.courseTitle}</span>
            </div>
            <h2 className="mt-2 text-base font-semibold text-ink-primary">{activeModule.title}</h2>
            <p className="mt-1 text-xs text-ink-secondary">{activeModule.summary}</p>

            <form onSubmit={handleSwapVideo} className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
              <input
                type="text"
                value={videoUrlInput}
                onChange={(e) => setVideoUrlInput(e.target.value)}
                placeholder="Paste any custom YouTube course URL or Video ID to play in this frame..."
                className="min-w-0 flex-1 rounded-control border border-border-strong bg-canvas px-3 py-1.5 text-xs text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-control border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink-primary hover:bg-surface-subtle"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Load Video
              </button>
            </form>
            {swapFeedback && <p className="mt-1.5 text-[11px] text-accent-learn">{swapFeedback}</p>}
          </div>

          {/* Sequential Module List */}
          <div className="rounded-card border border-border bg-surface p-4 shadow-card">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-muted">
              <Film className="h-3.5 w-3.5" />
              All Sequential Chapters (Unlock One by One)
            </h3>
            <div className="mt-3 space-y-2">
              {UE58_LEARNING_MODULES.map((mod) => {
                const unlocked = unlockedIds.has(mod.id);
                const prog = progressMap[mod.id];
                const isSelected = mod.id === activeModule.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => setSelectedModuleId(mod.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-control border px-3 py-2.5 text-left transition",
                      isSelected
                        ? "border-accent-learn bg-accent-learn-soft"
                        : unlocked
                          ? "border-border bg-canvas hover:border-border-strong"
                          : "cursor-not-allowed border-border bg-surface-subtle opacity-60"
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-semibold text-ink-primary">
                        {prog?.status === "verified" ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-money" />
                        ) : unlocked ? (
                          <PlayCircle className="h-4 w-4 shrink-0 text-accent-learn" />
                        ) : (
                          <Lock className="h-4 w-4 shrink-0 text-ink-muted" />
                        )}
                        <span className="truncate">
                          {mod.id}: {mod.title}
                        </span>
                      </div>
                      <div className="mt-0.5 pl-6 font-mono text-[11px] text-ink-muted">
                        {mod.pillar} • {formatSeconds(mod.startSec)}–{formatSeconds(mod.endSec)}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-semibold text-ink-secondary">
                      {prog?.status === "verified" ? "VERIFIED" : `${prog?.watchPct ?? 0}%`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Panel: Dual Verification Gate */}
        <div className={isMobile ? "" : "col-span-4"}>
          <VerificationPanel
            key={activeModule.id}
            module={activeModule}
            progress={activeProgress}
            isMobile={isMobile}
            localVerifierUrl={localVerifierUrl}
            localVerifierOnline={localVerifierOnline}
            onVerificationUpdate={(patch) => onUpsertProgress(activeModule.id, patch)}
          />
        </div>
      </div>
    </div>
  );
}
