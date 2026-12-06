import React, { useMemo, useState, useCallback, useEffect } from "react";
import {
  BookOpen,
  Bot,
  CheckCircle2,
  Cpu,
  Feather,
  Film,
  Lock,
  PlayCircle,
  RefreshCw,
} from "lucide-react";
import { UE58_LEARNING_MODULES, UE58_LEARNING_STAGES } from "@/data/ue58-curriculum";
import type {
  LearningModuleProgress,
  LearningStageId,
  LearningTrackKind,
  LessonKind,
} from "@/types/domain";
import {
  computeUnlockedModuleIds,
  evaluateModuleReadiness,
} from "@/lib/logic/curriculum-engine";
import {
  YouTubeStrictPlayer,
  type VideoWindowMode,
} from "@/components/learning/YouTubeStrictPlayer";
import { MasteryReader } from "@/components/learning/MasteryReader";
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

const LESSON_KIND_BADGE: Record<
  LessonKind,
  { bg: string; text: string; icon: React.ComponentType<{ className?: string }> }
> = {
  craft: { bg: "bg-surface-subtle", text: "text-ink-primary", icon: PlayCircle },
  hardware: { bg: "bg-accent-hardware-soft", text: "text-accent-hardware", icon: Cpu },
  ai: { bg: "bg-accent-learn-soft", text: "text-accent-learn", icon: Bot },
  narrative: { bg: "bg-accent-money-soft", text: "text-accent-money", icon: Feather },
};

export function LearningStudio({
  progressMap,
  isMobile,
  localVerifierUrl,
  localVerifierOnline,
  onUpsertProgress,
  onCreateTimestampNote,
}: LearningStudioProps) {
  const [activeStageId, setActiveStageId] = useState<LearningStageId>("S1");
  const [stageTrackFilter, setStageTrackFilter] = useState<"all" | LearningTrackKind>("all");
  const [selectedModuleId, setSelectedModuleId] = useState<string>(UE58_LEARNING_MODULES[0].id);
  const [activeSubView, setActiveSubView] = useState<string>(
    UE58_LEARNING_MODULES[0].lessons[0].id
  );
  const [customVideoOverrides, setCustomVideoOverrides] = useState<Record<string, string>>({});
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [swapFeedback, setSwapFeedback] = useState<string | null>(null);
  const [videoWindowMode, setVideoWindowMode] = useState<VideoWindowMode>("normal");

  const unlockedIds = useMemo(
    () => computeUnlockedModuleIds(UE58_LEARNING_MODULES, progressMap),
    [progressMap]
  );

  const activeStage = useMemo(
    () => UE58_LEARNING_STAGES.find((s) => s.id === activeStageId) ?? UE58_LEARNING_STAGES[0],
    [activeStageId]
  );

  const stageModules = useMemo(() => {
    const inStage = UE58_LEARNING_MODULES.filter((m) => m.stageId === activeStageId);
    if (activeStageId === "S1" && stageTrackFilter !== "all") {
      return inStage.filter((m) => m.track === stageTrackFilter);
    }
    return inStage;
  }, [activeStageId, stageTrackFilter]);

  const activeModule = useMemo(
    () =>
      UE58_LEARNING_MODULES.find((m) => m.id === selectedModuleId) ?? UE58_LEARNING_MODULES[0],
    [selectedModuleId]
  );

  // Reset sub-lesson tab cleanly whenever switching modules
  useEffect(() => {
    setActiveSubView(activeModule.lessons[0]?.id ?? "guide");
    setSwapFeedback(null);
  }, [activeModule.id, activeModule.lessons]);

  const activeProgress = progressMap[activeModule.id];
  const activeReadiness = useMemo(
    () => evaluateModuleReadiness(activeModule, activeProgress),
    [activeModule, activeProgress]
  );

  const activeLesson = useMemo(
    () => activeModule.lessons.find((l) => l.id === activeSubView) ?? null,
    [activeModule.lessons, activeSubView]
  );

  const activeLessonKey = activeLesson ? `${activeModule.id}__${activeLesson.id}` : "";
  const activeLessonProgress = activeLesson
    ? activeProgress?.lessons?.[activeLesson.id]
    : undefined;

  const activeVideoId = activeLesson
    ? customVideoOverrides[activeLessonKey] ?? activeLesson.youtubeVideoId
    : "";

  const handleLessonProgressSync = useCallback(
    (maxWatchedSec: number, watchPct: number, segmentCompleted: boolean) => {
      if (!activeLesson) return;
      const nowIso = new Date().toISOString();
      const prevLessons = activeProgress?.lessons ?? {};
      const prevEntry = prevLessons[activeLesson.id];

      const nextLessons = {
        ...prevLessons,
        [activeLesson.id]: {
          maxWatchedSec: Math.max(prevEntry?.maxWatchedSec ?? 0, maxWatchedSec),
          watchPct: Math.max(prevEntry?.watchPct ?? 0, watchPct),
          completed: Boolean(prevEntry?.completed || segmentCompleted || watchPct >= 95),
          updatedAt: nowIso,
        },
      };

      const nextReadiness = evaluateModuleReadiness(activeModule, {
        ...(activeProgress ?? {
          moduleId: activeModule.id,
          maxWatchedSec: 0,
          watchPct: 0,
          status: "watching",
          startedAt: nowIso,
          inAppPassed: false,
          localCheckPassed: false,
          updatedAt: nowIso,
        }),
        lessons: nextLessons,
      });

      const prevStatus = activeProgress?.status;
      const nextStatus =
        prevStatus === "verified"
          ? "verified"
          : nextReadiness.readyForVerification
            ? "verifying"
            : "watching";

      void onUpsertProgress(activeModule.id, {
        maxWatchedSec: Math.max(activeProgress?.maxWatchedSec ?? 0, maxWatchedSec),
        watchPct: nextReadiness.overallWatchPct,
        lessons: nextLessons,
        status: nextStatus,
        startedAt: activeProgress?.startedAt ?? nowIso,
        inAppPassed: activeProgress?.inAppPassed ?? false,
        localCheckPassed: activeProgress?.localCheckPassed ?? false,
      });
    },
    [activeLesson, activeModule, activeProgress, onUpsertProgress]
  );

  const handleMarkGuideStudied = useCallback(async () => {
    const nowIso = new Date().toISOString();
    const nextReadiness = evaluateModuleReadiness(activeModule, {
      ...(activeProgress ?? {
        moduleId: activeModule.id,
        maxWatchedSec: 0,
        watchPct: 0,
        status: "watching",
        startedAt: nowIso,
        inAppPassed: false,
        localCheckPassed: false,
        updatedAt: nowIso,
      }),
      guideStudied: true,
    });

    await onUpsertProgress(activeModule.id, {
      guideStudied: true,
      status:
        activeProgress?.status === "verified"
          ? "verified"
          : nextReadiness.readyForVerification
            ? "verifying"
            : "watching",
      startedAt: activeProgress?.startedAt ?? nowIso,
    });
  }, [activeModule, activeProgress, onUpsertProgress]);

  const handleSwapVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLesson) return;
    const extracted = extractYouTubeVideoId(videoUrlInput);
    if (!extracted) {
      setSwapFeedback("Invalid YouTube URL or 11-character video ID.");
      return;
    }
    setCustomVideoOverrides((prev) => ({ ...prev, [activeLessonKey]: extracted }));
    setVideoUrlInput("");
    setSwapFeedback(
      `Loaded custom YouTube video ${extracted} for "${activeLesson.label}" — full real length detected automatically.`
    );
  };

  const totalVerified = UE58_LEARNING_MODULES.filter(
    (m) => progressMap[m.id]?.status === "verified"
  ).length;
  const totalVideoCount = UE58_LEARNING_MODULES.reduce((sum, m) => sum + m.lessons.length, 0);

  return (
    <div className="space-y-5">
      {/* Academy Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink-primary">
            UE 5.8.4 Mastery Academy — Silicon, Engine, Story &amp; AI Direction
          </h1>
          <p className="text-sm text-ink-secondary">
            {UE58_LEARNING_MODULES.length} deep multi-lesson modules ({totalVideoCount} curated
            full-length Craft, Hardware, Story &amp; AI videos + book-grade written handbooks).
          </p>
        </div>
        <div className="rounded-control border border-indigo-200 bg-accent-learn-soft px-3 py-1.5 font-mono text-xs font-semibold text-accent-learn">
          Mastery: {totalVerified} / {UE58_LEARNING_MODULES.length} Modules Verified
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
                setStageTrackFilter("all");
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
              <div className="mt-2 text-sm font-bold text-ink-primary">{stage.title}</div>
              <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">{stage.outcome}</p>
            </button>
          );
        })}
      </div>

      {/* Stage 1 Parallel Track Switcher (Technical + Narrative Psychology) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border bg-surface px-4 py-2.5">
        <div className="text-xs text-ink-secondary">
          <strong className="font-semibold text-ink-primary">{activeStage.badge}:</strong>{" "}
          {activeStage.subtitle}
        </div>
        {activeStageId === "S1" ? (
          <div className="flex shrink-0 gap-1.5">
            {(
              [
                { id: "all", label: "All (17)" },
                { id: "technical", label: "UE 5.8 Tech (14)" },
                { id: "narrative", label: "Story & Psychology (3)" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setStageTrackFilter(t.id)}
                className={cn(
                  "rounded-control px-2.5 py-1 text-xs font-semibold transition",
                  stageTrackFilter === t.id
                    ? "bg-ink-primary text-white"
                    : "border border-border bg-canvas text-ink-secondary hover:text-ink-primary"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Main Split: 8-Col (or 12-Col when Video Expanded) Multi-Lesson Stepper + Video/Reader / 4-Col Dual Verifier */}
      <div className={isMobile ? "space-y-5" : "grid grid-cols-12 gap-5"}>
        <div
          className={
            isMobile
              ? "space-y-4"
              : videoWindowMode === "expanded"
                ? "col-span-12 space-y-4"
                : "col-span-8 space-y-4"
          }
        >
          {/* Inside-Module Multi-Lesson Stepper Bar */}
          <div className="rounded-card border border-border bg-surface p-3 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="rounded-control bg-surface-subtle px-2 py-0.5 font-mono text-[11px] font-bold text-ink-primary">
                  {activeModule.id} • {activeModule.chapterLabel}
                </span>
                <span className="text-xs font-semibold text-ink-primary">
                  {activeModule.title}
                </span>
              </div>
              <span className="font-mono text-[11px] font-semibold text-ink-secondary">
                Lessons: {activeReadiness.completedVideoLessons}/{activeReadiness.totalVideoLessons}{" "}
                • Guide: {activeReadiness.guideStudied ? "Done" : "Pending"}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-border pt-2.5">
              {activeModule.lessons.map((lesson) => {
                const badge = LESSON_KIND_BADGE[lesson.kind];
                const Icon = badge.icon;
                const lProg = activeProgress?.lessons?.[lesson.id];
                const isDone = Boolean(lProg?.completed || (lProg?.watchPct ?? 0) >= 95);
                const isSelected = activeSubView === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setActiveSubView(lesson.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-control border px-3 py-1.5 text-xs font-semibold transition",
                      isSelected
                        ? "border-ink-primary bg-ink-primary text-white"
                        : "border-border bg-canvas text-ink-primary hover:border-border-strong"
                    )}
                  >
                    {isDone ? (
                      <CheckCircle2
                        className={cn("h-3.5 w-3.5", isSelected ? "text-emerald-300" : "text-accent-money")}
                      />
                    ) : (
                      <Icon className={cn("h-3.5 w-3.5", isSelected ? "text-white" : badge.text)} />
                    )}
                    <span>{lesson.label}</span>
                    <span className="font-mono text-[10px] opacity-80">
                      {isDone ? "100%" : `${lProg?.watchPct ?? 0}%`}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setActiveSubView("guide")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-control border px-3 py-1.5 text-xs font-semibold transition",
                  activeSubView === "guide"
                    ? "border-ink-primary bg-ink-primary text-white"
                    : "border-amber-200 bg-accent-hardware-soft text-accent-hardware hover:border-amber-400"
                )}
              >
                {activeReadiness.guideStudied ? (
                  <CheckCircle2
                    className={cn(
                      "h-3.5 w-3.5",
                      activeSubView === "guide" ? "text-emerald-300" : "text-accent-money"
                    )}
                  />
                ) : (
                  <BookOpen className="h-3.5 w-3.5" />
                )}
                <span>Mastery Guide (Prose + HW + AI)</span>
              </button>
            </div>
          </div>

          {/* Active Sub-View: Either Strict Anti-Skip YouTube Lesson OR Long-Form Editorial Mastery Reader */}
          {activeLesson ? (
            <>
              <YouTubeStrictPlayer
                moduleId={activeLessonKey}
                videoId={activeVideoId}
                lessonCode={`${activeModule.id} • ${activeLesson.label}`}
                lessonTitle={activeLesson.title}
                startSec={activeLesson.startSec}
                endSec={activeLesson.endSec}
                initialMaxWatchedSec={activeLessonProgress?.maxWatchedSec ?? activeLesson.startSec}
                windowMode={videoWindowMode}
                onWindowModeChange={setVideoWindowMode}
                onProgressSync={handleLessonProgressSync}
                onPinNoteAtTimestamp={(sec) =>
                  void onCreateTimestampNote(
                    activeModule.id,
                    `${activeModule.title} (${activeLesson.label})`,
                    sec
                  )
                }
              />

              <div className="rounded-card border border-border bg-surface p-4 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={cn(
                      "rounded-control px-2 py-0.5 font-mono text-[11px] font-semibold",
                      LESSON_KIND_BADGE[activeLesson.kind].bg,
                      LESSON_KIND_BADGE[activeLesson.kind].text
                    )}
                  >
                    {activeLesson.label} • {activeLesson.creator}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSubView("guide")}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-accent-learn hover:underline"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Read Full Mastery Guide, Hardware &amp; AI Protocol &rarr;
                  </button>
                </div>
                <h2 className="mt-2 text-base font-bold text-ink-primary">{activeLesson.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {activeLesson.whyItMatters}
                </p>

                <form
                  onSubmit={handleSwapVideo}
                  className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3"
                >
                  <input
                    type="text"
                    value={videoUrlInput}
                    onChange={(e) => setVideoUrlInput(e.target.value)}
                    placeholder="Optional: paste any custom YouTube URL for this lesson (full length auto-detected)..."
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
                {swapFeedback ? (
                  <p className="mt-1.5 text-[11px] text-accent-learn">{swapFeedback}</p>
                ) : null}
              </div>
            </>
          ) : (
            <MasteryReader
              module={activeModule}
              guideStudied={activeReadiness.guideStudied}
              onMarkGuideStudied={handleMarkGuideStudied}
            />
          )}

          {/* Stage Modules List */}
          <div className="rounded-card border border-border bg-surface p-4 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                <Film className="h-3.5 w-3.5" />
                {activeStage.badge} Modules ({stageModules.length})
              </h3>
              <span className="font-mono text-[11px] text-ink-muted">
                Story &amp; UE 5.8 Tech unlock in parallel in Stage 1
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {stageModules.map((mod) => {
                const unlocked = unlockedIds.has(mod.id);
                const prog = progressMap[mod.id];
                const modReady = evaluateModuleReadiness(mod, prog);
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
                          mod.track === "narrative" ? (
                            <Feather className="h-4 w-4 shrink-0 text-accent-money" />
                          ) : (
                            <PlayCircle className="h-4 w-4 shrink-0 text-accent-learn" />
                          )
                        ) : (
                          <Lock className="h-4 w-4 shrink-0 text-ink-muted" />
                        )}
                        <span className="truncate">
                          {mod.id} ({mod.chapterLabel}): {mod.title}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 pl-6 font-mono text-[11px] text-ink-muted">
                        <span>
                          {mod.lessons.length} video{mod.lessons.length > 1 ? "s" : ""} + Handbook
                        </span>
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
                          ? `${modReady.overallWatchPct}%`
                          : "LOCKED"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Dual Verification Gate */}
        <div
          className={
            isMobile ? "" : videoWindowMode === "expanded" ? "col-span-12" : "col-span-4"
          }
        >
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
