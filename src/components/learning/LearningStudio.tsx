import React, { useMemo, useState, useCallback } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Film,
  Lock,
  PlayCircle,
  RefreshCw,
} from "lucide-react";
import { UE58_LEARNING_MODULES, UE58_LEARNING_STAGES } from "@/data/ue58-curriculum";
import type { LearningModuleProgress, LearningStageId } from "@/types/domain";
import { YouTubeStrictPlayer } from "@/components/learning/YouTubeStrictPlayer";
import { VerificationPanel } from "@/components/learning/VerificationPanel";
import { cn, extractYouTubeVideoId } from "@/lib/utils";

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
  const [activeStageId, setActiveStageId] = useState<LearningStageId>("S1");
  const [selectedModuleId, setSelectedModuleId] = useState<string>(UE58_LEARNING_MODULES[0].id);
  const [customVideoOverrides, setCustomVideoOverrides] = useState<Record<string, string>>({});
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [swapFeedback, setSwapFeedback] = useState<string | null>(null);
  const [hardwareExpanded, setHardwareExpanded] = useState(true);

  // Sequential progression across the entire 26-module 3-stage mastery ladder:
  // Module 0 is always unlocked; Module N unlocks once Module N-1 is VERIFIED.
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

  const stageModules = useMemo(
    () => UE58_LEARNING_MODULES.filter((m) => m.stageId === activeStageId),
    [activeStageId]
  );

  const activeStage = useMemo(
    () => UE58_LEARNING_STAGES.find((s) => s.id === activeStageId) ?? UE58_LEARNING_STAGES[0],
    [activeStageId]
  );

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
    setSwapFeedback(`Loaded YouTube video ${extracted} — full real length detected automatically.`);
  };

  const totalVerified = UE58_LEARNING_MODULES.filter(
    (m) => progressMap[m.id]?.status === "verified"
  ).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink-primary">
            Unreal Engine 5.8.4 — 3-Stage Mastery Roadmap
          </h1>
          <p className="text-sm text-ink-secondary">
            Ground-up game shipping → Engine C++ source customization → Studio multiplayer &amp;
            technical direction, with inline hardware architecture deep-dives.
          </p>
        </div>
        <div className="rounded-control border border-indigo-200 bg-accent-learn-soft px-3 py-1.5 font-mono text-xs font-semibold text-accent-learn">
          Total Mastery: {totalVerified} / {UE58_LEARNING_MODULES.length} Modules
        </div>
      </div>

      {/* 3-Stage Mastery Selector */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {UE58_LEARNING_STAGES.map((stage) => {
          const mods = UE58_LEARNING_MODULES.filter((m) => m.stageId === stage.id);
          const doneCount = mods.filter((m) => progressMap[m.id]?.status === "verified").length;
          const isSelected = activeStageId === stage.id;
          const hasAnyUnlocked = mods.some((m) => unlockedIds.has(m.id));
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => {
                setActiveStageId(stage.id);
                const firstUnlocked = mods.find((m) => unlockedIds.has(m.id));
                if (firstUnlocked) setSelectedModuleId(firstUnlocked.id);
              }}
              className={cn(
                "rounded-card border p-3.5 text-left transition shadow-card",
                isSelected
                  ? "border-ink-primary bg-surface ring-1 ring-ink-primary"
                  : "border-border bg-surface/80 hover:border-border-strong"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "rounded-control px-2 py-0.5 font-mono text-[11px] font-semibold",
                    isSelected
                      ? "bg-ink-primary text-white"
                      : hasAnyUnlocked
                        ? "bg-accent-learn-soft text-accent-learn"
                        : "bg-surface-subtle text-ink-muted"
                  )}
                >
                  {stage.badge}
                </span>
                <span className="font-mono text-xs font-semibold text-ink-secondary">
                  {doneCount} / {mods.length}
                </span>
              </div>
              <div className="mt-2 text-sm font-semibold text-ink-primary">{stage.title}</div>
              <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">{stage.outcome}</p>
            </button>
          );
        })}
      </div>

      {/* Active Stage Overview Strip */}
      <div className="rounded-control border border-border bg-surface px-4 py-2.5 text-xs text-ink-secondary">
        <strong className="font-semibold text-ink-primary">{activeStage.badge}:</strong>{" "}
        {activeStage.subtitle}
      </div>

      {/* Main Studio Split: 8-Col Video + Hardware Deep-Dive + Stage Modules / 4-Col Dual Verifier */}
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
              <span className="rounded-control bg-surface-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-primary">
                {activeModule.id} • {activeModule.chapterLabel} • {activeModule.pillar}
              </span>
              <span className="text-xs text-ink-muted">{activeModule.creator}</span>
            </div>
            <h2 className="mt-2 text-base font-bold text-ink-primary">{activeModule.title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              {activeModule.summary}
            </p>

            <form
              onSubmit={handleSwapVideo}
              className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3"
            >
              <input
                type="text"
                value={videoUrlInput}
                onChange={(e) => setVideoUrlInput(e.target.value)}
                placeholder="Paste any custom YouTube URL or Video ID (full real length detected automatically)..."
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

          {/* Contextual Hardware Deep-Dive (Embedded Right Where This Topic Touches Real Hardware) */}
          <div className="rounded-card border border-amber-200 bg-accent-hardware-soft p-4 shadow-card">
            <button
              type="button"
              onClick={() => setHardwareExpanded((prev) => !prev)}
              className="flex w-full items-center justify-between gap-3 text-left"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-amber-100 text-accent-hardware">
                  <Cpu className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-accent-hardware">
                    Under the Hood: Hardware Deep-Dive • {activeModule.hardwareDeepDive.subsystem}
                  </div>
                  <div className="text-sm font-bold text-ink-primary">
                    {activeModule.hardwareDeepDive.title}
                  </div>
                </div>
              </div>
              {hardwareExpanded ? (
                <ChevronUp className="h-4 w-4 shrink-0 text-accent-hardware" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0 text-accent-hardware" />
              )}
            </button>

            {hardwareExpanded ? (
              <div className="mt-3 space-y-3 border-t border-amber-200/80 pt-3">
                <p className="text-xs leading-relaxed text-ink-primary">
                  {activeModule.hardwareDeepDive.explanation}
                </p>
                <ul className="space-y-1.5 text-xs text-ink-secondary">
                  {activeModule.hardwareDeepDive.keyMechanics.map((mech, i) => (
                    <li
                      key={i}
                      className="rounded-control border border-amber-200/70 bg-surface px-3 py-2 text-ink-primary"
                    >
                      • {mech}
                    </li>
                  ))}
                </ul>
                <div className="rounded-control bg-ink-primary px-3 py-2 text-xs text-white">
                  <strong className="font-mono text-amber-300">Hardware Rule:</strong>{" "}
                  {activeModule.hardwareDeepDive.bottleneckRule}
                </div>
              </div>
            ) : null}
          </div>

          {/* Stage Modules List */}
          <div className="rounded-card border border-border bg-surface p-4 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                <Film className="h-3.5 w-3.5" />
                {activeStage.badge} Curriculum ({stageModules.length} Full-Length Modules)
              </h3>
              <span className="font-mono text-[11px] text-ink-muted">
                Verify each module to unlock next
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {stageModules.map((mod) => {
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
                        ? "border-ink-primary bg-canvas"
                        : unlocked
                          ? "border-border bg-surface hover:border-border-strong"
                          : "cursor-not-allowed border-border bg-surface-subtle opacity-65"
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
                          {mod.id} ({mod.chapterLabel}): {mod.title}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 pl-6 font-mono text-[11px] text-ink-muted">
                        <span>{mod.pillar}</span>
                        <span>•</span>
                        <span className="text-accent-hardware">
                          HW: {mod.hardwareDeepDive.subsystem}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-semibold text-ink-secondary">
                      {prog?.status === "verified"
                        ? "VERIFIED"
                        : unlocked
                          ? `${prog?.watchPct ?? 0}%`
                          : "LOCKED"}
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
