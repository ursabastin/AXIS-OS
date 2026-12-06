"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bike,
  CheckCircle2,
  Cloud,
  Dumbbell,
  Flame,
  Plus,
  RefreshCw,
  Scale,
  Sparkles,
  Target,
  TrendingUp,
  X,
  XCircle,
} from "lucide-react";
import type {
  ExerciseSetLog,
  NutritionChecks,
  PhysicalDayLog,
  PhysicalProfile,
  TrainingMode,
} from "@/types/domain";
import {
  buildExerciseLogsFromTemplate,
  computeBodyMetrics,
  computePhysicalAnalytics,
  DEFAULT_NUTRITION_CHECKS,
  DEFAULT_PHYSICAL_PROFILE,
  getDayPlanByDayIndex,
  getWeeklyPlanForMode,
} from "@/data/training-plans";
import { cn, getTodayDateKey } from "@/lib/utils";

interface PhysicalTrackerProps {
  profile: PhysicalProfile | null;
  logs: Record<string, PhysicalDayLog>;
  onSaveProfile: (patch: Partial<PhysicalProfile>) => Promise<void>;
  onSaveDayLog: (log: PhysicalDayLog) => Promise<void>;
}

export function PhysicalTracker({
  profile,
  logs,
  onSaveProfile,
  onSaveDayLog,
}: PhysicalTrackerProps) {
  const activeProfile: PhysicalProfile = profile ?? DEFAULT_PHYSICAL_PROFILE;
  const mode: TrainingMode = activeProfile.trainingMode;
  const todayKey = getTodayDateKey();
  const todayDayIndex = new Date().getDay();

  const [activeView, setActiveView] = useState<"plan" | "analytics">("plan");
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(todayDayIndex);
  const [showGymModal, setShowGymModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(false);

  const [weightInput, setWeightInput] = useState(String(activeProfile.currentWeightKg));
  const [targetWeightInput, setTargetWeightInput] = useState(String(activeProfile.targetWeightKg));
  const [heightInput, setHeightInput] = useState(String(activeProfile.heightCm));
  const [newExName, setNewExName] = useState("");
  const [newExSets, setNewExSets] = useState(3);
  const [newExReps, setNewExReps] = useState("10–12");
  const [savingCloud, setSavingCloud] = useState(false);

  const metrics = useMemo(() => computeBodyMetrics(activeProfile), [activeProfile]);
  const analytics = useMemo(
    () => computePhysicalAnalytics(activeProfile, logs, 14),
    [activeProfile, logs]
  );
  const weeklyPlan = useMemo(() => getWeeklyPlanForMode(mode), [mode]);
  const activeDayPlan = useMemo(
    () => getDayPlanByDayIndex(mode, selectedDayIndex),
    [mode, selectedDayIndex]
  );

  const todayLog: PhysicalDayLog = useMemo(() => {
    const existing = logs[todayKey];
    if (existing) return existing;
    return {
      dateKey: todayKey,
      activities: [],
      energyScore: 3,
      sessionType: activeDayPlan.sessionType,
      trainingModeUsed: mode,
      exercises: buildExerciseLogsFromTemplate(activeDayPlan),
      cyclingMinutes: activeDayPlan.sessionType === "cycling" ? activeDayPlan.targetMinutes : undefined,
      cyclingKm: activeDayPlan.cyclingTargetKm,
      cyclingCompleted: false,
      nutritionChecks: { ...DEFAULT_NUTRITION_CHECKS },
      updatedAt: new Date().toISOString(),
    };
  }, [logs, todayKey, activeDayPlan, mode]);

  // If user swapped selected day or switched to Gym Mode today and hasn't customized exercises yet,
  // provide a clean "Load This Session" sync button or derive exercises seamlessly.
  const exercises: ExerciseSetLog[] = useMemo(() => {
    if (todayLog.exercises && todayLog.exercises.length > 0 && todayLog.trainingModeUsed === mode) {
      return todayLog.exercises;
    }
    return buildExerciseLogsFromTemplate(activeDayPlan);
  }, [todayLog.exercises, todayLog.trainingModeUsed, mode, activeDayPlan]);

  const nutrition: NutritionChecks = todayLog.nutritionChecks ?? DEFAULT_NUTRITION_CHECKS;

  const persistDay = async (patch: Partial<PhysicalDayLog>) => {
    setSavingCloud(true);
    try {
      await onSaveDayLog({
        ...todayLog,
        trainingModeUsed: mode,
        sessionType: todayLog.sessionType ?? activeDayPlan.sessionType,
        exercises,
        nutritionChecks: nutrition,
        ...patch,
        updatedAt: new Date().toISOString(),
      });
    } finally {
      setSavingCloud(false);
    }
  };

  const handleLoadDayPlan = async (dayIdx: number) => {
    setSelectedDayIndex(dayIdx);
    const chosen = getDayPlanByDayIndex(mode, dayIdx);
    await persistDay({
      sessionType: chosen.sessionType,
      trainingModeUsed: mode,
      exercises: buildExerciseLogsFromTemplate(chosen),
      cyclingMinutes: chosen.sessionType === "cycling" ? chosen.targetMinutes : todayLog.cyclingMinutes,
      cyclingKm: chosen.cyclingTargetKm ?? todayLog.cyclingKm,
    });
  };

  const handleToggleExercise = async (id: string) => {
    const next = exercises.map((ex) => {
      if (ex.id !== id) return ex;
      const done = !ex.completed;
      return {
        ...ex,
        completed: done,
        completedSets: done ? ex.targetSets : 0,
      };
    });
    await persistDay({ exercises: next });
  };

  const handleUpdateExercise = async (id: string, patch: Partial<ExerciseSetLog>) => {
    const next = exercises.map((ex) => {
      if (ex.id !== id) return ex;
      const merged = { ...ex, ...patch };
      if (patch.completedSets !== undefined) {
        merged.completed = merged.completedSets >= merged.targetSets;
      }
      return merged;
    });
    await persistDay({ exercises: next });
  };

  const handleAddExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExName.trim()) return;
    const added: ExerciseSetLog = {
      id: `custom_${Date.now()}`,
      name: newExName.trim(),
      targetSets: Math.max(1, Number(newExSets) || 3),
      targetReps: newExReps.trim() || "10",
      completedSets: 0,
      completed: false,
    };
    await persistDay({ exercises: [...exercises, added] });
    setNewExName("");
  };

  const handleToggleNutrition = async (key: keyof NutritionChecks) => {
    await persistDay({
      nutritionChecks: {
        ...nutrition,
        [key]: !nutrition[key],
      },
    });
  };

  const handleLogWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(weightInput);
    if (!Number.isFinite(parsed) || parsed < 30 || parsed > 180) return;
    setSavingCloud(true);
    try {
      await Promise.all([
        onSaveProfile({
          heightCm: activeProfile.heightCm,
          startWeightKg: activeProfile.startWeightKg,
          currentWeightKg: parsed,
          targetWeightKg: activeProfile.targetWeightKg,
          trainingMode: activeProfile.trainingMode,
          gymStartedAt: activeProfile.gymStartedAt,
        }),
        onSaveDayLog({
          ...todayLog,
          weightKg: parsed,
          updatedAt: new Date().toISOString(),
        }),
      ]);
    } finally {
      setSavingCloud(false);
    }
  };

  const handleSaveGoals = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextTarget = Number(targetWeightInput);
    const nextHeight = Number(heightInput);
    if (!Number.isFinite(nextTarget) || !Number.isFinite(nextHeight)) return;
    setSavingCloud(true);
    try {
      await onSaveProfile({
        heightCm: Math.min(230, Math.max(120, nextHeight)),
        startWeightKg: activeProfile.startWeightKg,
        currentWeightKg: activeProfile.currentWeightKg,
        targetWeightKg: Math.min(130, Math.max(40, nextTarget)),
        trainingMode: activeProfile.trainingMode,
        gymStartedAt: activeProfile.gymStartedAt,
      });
      setEditingGoal(false);
    } finally {
      setSavingCloud(false);
    }
  };

  const handleSwitchTrainingMode = async (nextMode: TrainingMode) => {
    setSavingCloud(true);
    try {
      const gymStartedAt =
        nextMode === "gym"
          ? activeProfile.gymStartedAt ?? new Date().toISOString()
          : activeProfile.gymStartedAt;
      await onSaveProfile({
        heightCm: activeProfile.heightCm,
        startWeightKg: activeProfile.startWeightKg,
        currentWeightKg: activeProfile.currentWeightKg,
        targetWeightKg: activeProfile.targetWeightKg,
        trainingMode: nextMode,
        gymStartedAt,
      });
      const updatedPlan = getDayPlanByDayIndex(nextMode, selectedDayIndex);
      await onSaveDayLog({
        ...todayLog,
        sessionType: updatedPlan.sessionType,
        trainingModeUsed: nextMode,
        exercises: buildExerciseLogsFromTemplate(updatedPlan),
        cyclingMinutes:
          updatedPlan.sessionType === "cycling" ? updatedPlan.targetMinutes : todayLog.cyclingMinutes,
        cyclingKm: updatedPlan.cyclingTargetKm ?? todayLog.cyclingKm,
        updatedAt: new Date().toISOString(),
      });
      setShowGymModal(false);
    } finally {
      setSavingCloud(false);
    }
  };

  const recentWeightLogs = useMemo(() => {
    return Object.values(logs)
      .filter((l) => typeof l.weightKg === "number")
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
      .slice(-10);
  }, [logs]);

  const recentDays = useMemo(
    () =>
      Object.values(logs)
        .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
        .slice(0, 7),
    [logs]
  );

  const completedExerciseCount = exercises.filter((e) => e.completed).length;
  const nutritionScore = Object.values(nutrition).filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* Header + Cloud Sync Status + Prominent "Gym is Starting" Switch */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold text-ink-primary">
              Physical Strength &amp; Body Recomposition
            </h1>
            <span className="inline-flex items-center gap-1 rounded-control border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-secondary">
              <Cloud className="h-3 w-3 text-accent-physical" />
              {savingCloud ? "Syncing..." : "Cloud Synced"}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-ink-secondary">
            7-day clean-strength system: <strong>3 days {mode === "gym" ? "Gym Compounds" : "Calisthenics"}</strong> +{" "}
            <strong>2 days Morning Cycling</strong> + <strong>2 Recovery days</strong>. Lean, strong, zero fluff.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Clean 2-Tab Switcher: Today & Plan vs Analytics */}
          <div className="inline-flex rounded-control border border-border bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setActiveView("plan")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-control px-3 py-1.5 text-xs font-semibold transition",
                activeView === "plan"
                  ? "bg-ink-primary text-white"
                  : "text-ink-secondary hover:text-ink-primary"
              )}
            >
              <Activity className="h-3.5 w-3.5" />
              Today &amp; Plan
            </button>
            <button
              type="button"
              onClick={() => setActiveView("analytics")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-control px-3 py-1.5 text-xs font-semibold transition",
                activeView === "analytics"
                  ? "bg-ink-primary text-white"
                  : "text-ink-secondary hover:text-ink-primary"
              )}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Analytics
            </button>
          </div>

          {mode === "calisthenics" ? (
            <button
              type="button"
              onClick={() => setShowGymModal(true)}
              className="inline-flex items-center gap-2 rounded-control bg-ink-primary px-3.5 py-2 text-xs font-semibold text-white shadow-card transition hover:bg-neutral-800"
            >
              <Dumbbell className="h-4 w-4 text-emerald-300" />
              Gym is Starting — Switch Plan
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowGymModal(true)}
              className="inline-flex items-center gap-2 rounded-control border border-teal-300 bg-accent-physical-soft px-3.5 py-2 text-xs font-semibold text-accent-physical transition hover:bg-teal-100"
            >
              <Dumbbell className="h-4 w-4" />
              Gym Mode Active
              {activeProfile.gymStartedAt
                ? ` • ${new Date(activeProfile.gymStartedAt).toLocaleDateString([], { month: "short", day: "numeric" })}`
                : ""}
            </button>
          )}
        </div>
      </div>

      {activeView === "analytics" ? (
        <div className="space-y-4">
          {/* Honest Growth Timeline Stretch Forecast */}
          <div className="rounded-card border border-border bg-surface p-4 shadow-card sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-base font-semibold text-ink-primary">
                  <BarChart3 className="h-4 w-4 text-accent-physical" />
                  Clean Growth Forecast &amp; Compliance Audit
                </h2>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  Based on your last {analytics.totalDaysLogged} logged day
                  {analytics.totalDaysLogged === 1 ? "" : "s"} (Workout + Calorie Surplus + Protein +
                  Hydration + Deep Sleep).
                </p>
              </div>
              <span className="rounded-control border border-border bg-canvas px-2.5 py-1 font-mono text-xs font-semibold text-ink-primary">
                Growth Efficiency: {analytics.effectiveGrowthEfficiencyPct}%
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-control border border-border bg-canvas p-3">
                <div className="text-[11px] font-medium text-ink-muted">
                  Ideal Timeline (100% Fuel + Sleep)
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-ink-primary">
                  {analytics.idealWeeksToTarget} weeks
                </div>
                <div className="text-[11px] text-ink-secondary">
                  at +0.30 kg/wk to reach {activeProfile.targetWeightKg} kg
                </div>
              </div>

              <div className="rounded-control border border-border bg-canvas p-3">
                <div className="text-[11px] font-medium text-ink-muted">
                  Actual Projected Timeline
                </div>
                <div
                  className={cn(
                    "mt-1 font-mono text-lg font-bold",
                    analytics.projectedWeeksToTarget === null
                      ? "text-accent-danger"
                      : (analytics.extraStretchWeeks ?? 0) > 4
                        ? "text-accent-alert"
                        : "text-accent-physical"
                  )}
                >
                  {analytics.projectedWeeksToTarget === null
                    ? "Stalled"
                    : `${analytics.projectedWeeksToTarget} weeks`}
                </div>
                <div className="text-[11px] text-ink-secondary">
                  {analytics.projectedWeeksToTarget === null
                    ? "Missing surplus/protein/sleep halts mass gain"
                    : `~+${analytics.projectedKgPerWeek} kg/wk at current compliance`}
                </div>
              </div>

              <div className="rounded-control border border-border bg-canvas p-3">
                <div className="text-[11px] font-medium text-ink-muted">Timeline Stretch Delay</div>
                <div
                  className={cn(
                    "mt-1 font-mono text-lg font-bold",
                    analytics.extraStretchWeeks === null || analytics.extraStretchWeeks > 0
                      ? "text-accent-danger"
                      : "text-accent-money"
                  )}
                >
                  {analytics.extraStretchWeeks === null
                    ? "Indefinite"
                    : analytics.extraStretchWeeks === 0
                      ? "0 weeks (On Track)"
                      : `+${analytics.extraStretchWeeks} extra weeks`}
                </div>
                <div className="text-[11px] text-ink-secondary">
                  Weakest pillar: <strong className="text-ink-primary">{analytics.bottleneckLabel}</strong>
                </div>
              </div>
            </div>

            <div
              className={cn(
                "mt-4 flex items-start gap-2.5 rounded-control border p-3 text-xs leading-relaxed",
                analytics.extraStretchWeeks === null || (analytics.extraStretchWeeks ?? 0) > 4
                  ? "border-amber-200 bg-accent-alert-soft text-ink-primary"
                  : "border-teal-200 bg-accent-physical-soft text-ink-primary"
              )}
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent-alert" />
              <span>{analytics.verdictMessage}</span>
            </div>
          </div>

          {/* Per-Pillar Hit vs. Miss Rates */}
          <div className="rounded-card border border-border bg-surface p-4 shadow-card sm:p-5">
            <h3 className="text-sm font-semibold text-ink-primary">
              Hit vs. Miss Breakdown (5 Non-Negotiable Growth Pillars)
            </h3>
            <div className="mt-3 space-y-3">
              {analytics.pillars.map((p) => (
                <div key={p.key} className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-ink-primary">{p.label}</span>
                    <span className="font-mono text-ink-secondary">
                      Hit <strong className="text-accent-money">{p.hits}</strong> • Missed{" "}
                      <strong className={p.misses > 0 ? "text-accent-danger" : "text-ink-muted"}>
                        {p.misses}
                      </strong>{" "}
                      ({p.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-control bg-surface-subtle">
                    <div
                      className={cn(
                        "h-full rounded-control transition-all",
                        p.pct >= 80
                          ? "bg-accent-physical"
                          : p.pct >= 50
                            ? "bg-amber-500"
                            : "bg-accent-danger"
                      )}
                      style={{ width: `${p.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Day-by-Day Hit / Miss Matrix */}
          <div className="rounded-card border border-border bg-surface p-4 shadow-card sm:p-5">
            <h3 className="text-sm font-semibold text-ink-primary">
              Daily Compliance Matrix (Last {analytics.dayRows.length} Logged Days)
            </h3>
            {analytics.dayRows.length === 0 ? (
              <p className="mt-3 rounded-control border border-dashed border-border bg-canvas p-4 text-center text-xs text-ink-muted">
                No days logged yet. Complete exercises and check off Surplus, Protein, Water, and
                Sleep on the Today &amp; Plan tab.
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[460px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-[11px] text-ink-muted">
                      <th className="py-2 pr-2 font-medium">Date</th>
                      <th className="py-2 px-2 font-medium">Workout</th>
                      <th className="py-2 px-2 text-center font-medium">Surplus</th>
                      <th className="py-2 px-2 text-center font-medium">Protein</th>
                      <th className="py-2 px-2 text-center font-medium">Water</th>
                      <th className="py-2 px-2 text-center font-medium">Sleep</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {analytics.dayRows.map((row) => (
                      <tr key={row.dateKey}>
                        <td className="py-2 pr-2 font-mono text-ink-secondary">
                          {row.dateKey}
                          {typeof row.weightKg === "number" ? ` (${row.weightKg}kg)` : ""}
                        </td>
                        <td className="py-2 px-2">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium",
                              row.workoutHit
                                ? "bg-accent-money-soft text-accent-money"
                                : "bg-accent-danger-soft text-accent-danger"
                            )}
                          >
                            {row.workoutHit ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : (
                              <XCircle className="h-3 w-3" />
                            )}
                            {row.sessionLabel}
                          </span>
                        </td>
                        {(
                          [
                            row.surplusHit,
                            row.proteinHit,
                            row.waterHit,
                            row.sleepHit,
                          ] as const
                        ).map((hit, idx) => (
                          <td key={idx} className="py-2 px-2 text-center">
                            {hit ? (
                              <CheckCircle2 className="mx-auto h-4 w-4 text-accent-money" />
                            ) : (
                              <XCircle className="mx-auto h-4 w-4 text-accent-danger/80" />
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
      {/* Body Recomposition & Weight Goal Strip (48 kg / 172 cm -> Clean Target) */}
      <div className="w-full min-w-0 overflow-hidden rounded-card border border-border bg-surface p-3.5 shadow-card sm:p-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-accent-physical" />
                <span className="text-sm font-semibold text-ink-primary">
                  Clean Mass Target: {activeProfile.currentWeightKg} kg → {activeProfile.targetWeightKg} kg
                </span>
                <span className="rounded-control bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink-secondary">
                  {activeProfile.heightCm} cm • BMI {metrics.bmi}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTargetWeightInput(String(activeProfile.targetWeightKg));
                  setHeightInput(String(activeProfile.heightCm));
                  setEditingGoal((v) => !v);
                }}
                className="text-xs font-medium text-ink-secondary underline hover:text-ink-primary"
              >
                {editingGoal ? "Close" : "Adjust Goal"}
              </button>
            </div>

            {/* Milestone Progress Bar */}
            <div>
              <div className="h-2.5 w-full overflow-hidden rounded-control bg-surface-subtle">
                <div
                  className="h-full rounded-control bg-accent-physical transition-all"
                  style={{ width: `${Math.max(4, metrics.progressPct)}%` }}
                />
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-mono text-ink-muted">
                  Start: {activeProfile.startWeightKg} kg
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {metrics.milestones.map((m) => (
                    <span
                      key={m.label}
                      className={cn(
                        "rounded-control border px-2 py-0.5 font-mono",
                        m.reached
                          ? "border-teal-200 bg-accent-physical-soft text-accent-physical font-semibold"
                          : "border-border bg-canvas text-ink-secondary"
                      )}
                    >
                      {m.label}: {m.weightKg} kg
                    </span>
                  ))}
                </div>
                <span className="font-mono font-semibold text-ink-primary">
                  {metrics.kgRemaining > 0 ? `${metrics.kgRemaining} kg to go` : "Target Reached"}
                </span>
              </div>
            </div>

            {editingGoal ? (
              <form
                onSubmit={handleSaveGoals}
                className="flex flex-wrap items-end gap-2 rounded-control border border-border bg-canvas p-3"
              >
                <label className="text-[11px] font-medium text-ink-secondary">
                  Height (cm)
                  <input
                    type="number"
                    step="1"
                    min={120}
                    max={230}
                    value={heightInput}
                    onChange={(e) => setHeightInput(e.target.value)}
                    className="mt-1 block w-24 rounded-control border border-border-strong bg-surface px-2.5 py-1.5 font-mono text-xs text-ink-primary"
                  />
                </label>
                <label className="text-[11px] font-medium text-ink-secondary">
                  Clean Target Weight (kg)
                  <input
                    type="number"
                    step="0.5"
                    min={40}
                    max={130}
                    value={targetWeightInput}
                    onChange={(e) => setTargetWeightInput(e.target.value)}
                    className="mt-1 block w-28 rounded-control border border-border-strong bg-surface px-2.5 py-1.5 font-mono text-xs text-ink-primary"
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-control bg-ink-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800"
                >
                  Save to Cloud
                </button>
              </form>
            ) : null}
          </div>

          {/* Quick Daily Weigh-In + Lean Macros Summary */}
          <div className="flex min-w-0 flex-col justify-between gap-3 border-t border-border pt-3 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
            <form onSubmit={handleLogWeight} className="flex flex-wrap items-end gap-2">
              <label className="min-w-0 flex-1 text-xs font-medium text-ink-secondary">
                Log Today&apos;s Morning Weight (kg)
                <input
                  type="number"
                  step="0.1"
                  min={30}
                  max={180}
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-3 py-1.5 font-mono text-sm font-semibold text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
                />
              </label>
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-control bg-accent-physical px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
              >
                <TrendingUp className="h-3.5 w-3.5" />
                Save Weight
              </button>
            </form>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-control border border-border bg-canvas px-2 py-1.5">
                <div className="text-[10px] font-medium uppercase text-ink-muted">Clean Intake</div>
                <div className="font-mono text-xs font-semibold text-ink-primary">
                  {metrics.cleanSurplusKcal} kcal
                </div>
              </div>
              <div className="rounded-control border border-border bg-canvas px-2 py-1.5">
                <div className="text-[10px] font-medium uppercase text-ink-muted">Daily Protein</div>
                <div className="font-mono text-xs font-semibold text-accent-physical">
                  {metrics.proteinTargetG}g+
                </div>
              </div>
              <div className="rounded-control border border-border bg-canvas px-2 py-1.5">
                <div className="text-[10px] font-medium uppercase text-ink-muted">Clean Pace</div>
                <div className="font-mono text-[11px] font-semibold text-ink-primary">
                  0.3 kg/wk
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Schedule Strip (3 Strength + 2 Morning Cycling + 2 Recovery) */}
      <div className="rounded-card border border-border bg-surface p-4 shadow-card">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            7-Day Split ({mode === "gym" ? "3 Gym + 2 AM Cycling + 2 Recovery" : "3 Calisthenics + 2 AM Cycling + 2 Recovery"})
          </div>
          <span className="text-[11px] text-ink-secondary">
            Tap any day to swap today&apos;s session if your schedule shifts
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {weeklyPlan.map((day) => {
            const isSelected = day.dayIndex === selectedDayIndex;
            const isToday = day.dayIndex === todayDayIndex;
            const badgeText =
              day.sessionType === "cycling"
                ? "AM Cycling"
                : day.sessionType === "gym"
                  ? "Gym"
                  : day.sessionType === "calisthenics"
                    ? "Calisthenics"
                    : day.sessionType === "mobility"
                      ? "Mobility"
                      : "Rest";

            return (
              <button
                key={day.dayIndex}
                type="button"
                onClick={() => handleLoadDayPlan(day.dayIndex)}
                className={cn(
                  "flex flex-col items-start rounded-control border p-2.5 text-left transition",
                  isSelected
                    ? "border-ink-primary bg-ink-primary text-white"
                    : "border-border bg-canvas text-ink-primary hover:border-border-strong"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-mono text-xs font-semibold">{day.shortDay}</span>
                  {isToday ? (
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase",
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-accent-physical-soft text-accent-physical"
                      )}
                    >
                      Today
                    </span>
                  ) : null}
                </div>
                <span
                  className={cn(
                    "mt-1 text-xs font-medium",
                    isSelected
                      ? "text-white/90"
                      : day.sessionType === "cycling"
                        ? "text-accent-learn"
                        : day.sessionType === "gym" || day.sessionType === "calisthenics"
                          ? "text-accent-physical"
                          : "text-ink-secondary"
                  )}
                >
                  {badgeText}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Active Workout / Cycling Logger (7 cols) + Clean-Gain Nutrition & History (5 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-ink-primary">
                {activeDayPlan.sessionType === "cycling" ? (
                  <Bike className="h-4 w-4 text-accent-learn" />
                ) : activeDayPlan.sessionType === "gym" ? (
                  <Dumbbell className="h-4 w-4 text-accent-physical" />
                ) : (
                  <Activity className="h-4 w-4 text-accent-physical" />
                )}
                {activeDayPlan.title}
              </h2>
              <p className="mt-1 text-xs text-ink-secondary">{activeDayPlan.focus}</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-control bg-canvas px-2.5 py-1 font-mono text-xs text-ink-secondary">
              <Flame className="h-3.5 w-3.5 text-accent-physical" />
              {activeDayPlan.sessionType === "cycling"
                ? `${todayLog.cyclingMinutes ?? activeDayPlan.targetMinutes} min`
                : exercises.length > 0
                  ? `${completedExerciseCount}/${exercises.length} done`
                  : "Recovery"}
            </span>
          </div>

          {/* Morning Cycling Session Card */}
          {activeDayPlan.sessionType === "cycling" ? (
            <div className="space-y-4 rounded-control border border-indigo-200 bg-accent-learn-soft/40 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="text-xs font-medium text-ink-secondary">
                  Morning Ride Duration (minutes)
                  <input
                    type="number"
                    min={5}
                    max={180}
                    value={todayLog.cyclingMinutes ?? activeDayPlan.targetMinutes}
                    onChange={(e) =>
                      void persistDay({ cyclingMinutes: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="mt-1 w-full rounded-control border border-border-strong bg-surface px-3 py-2 font-mono text-sm font-semibold text-ink-primary"
                  />
                </label>
                <label className="text-xs font-medium text-ink-secondary">
                  Distance Covered (km)
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={150}
                    value={todayLog.cyclingKm ?? activeDayPlan.cyclingTargetKm ?? 10}
                    onChange={(e) =>
                      void persistDay({ cyclingKm: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="mt-1 w-full rounded-control border border-border-strong bg-surface px-3 py-2 font-mono text-sm font-semibold text-ink-primary"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() => void persistDay({ cyclingCompleted: !todayLog.cyclingCompleted })}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-control px-4 py-2.5 text-sm font-semibold transition",
                  todayLog.cyclingCompleted
                    ? "bg-accent-physical text-white"
                    : "bg-ink-primary text-white hover:bg-neutral-800"
                )}
              >
                <CheckCircle2 className="h-4 w-4" />
                {todayLog.cyclingCompleted
                  ? "Morning Cycling Session Logged in Cloud"
                  : "Complete Morning Cycling Session"}
              </button>
              <p className="text-[11px] text-ink-secondary">
                Tip for 48 kg frame: Eat a light banana/carb snack before riding and drink a protein + carbs meal within 45 min after so morning cycling builds your engine without eating muscle tissue.
              </p>
            </div>
          ) : activeDayPlan.sessionType === "rest" ? (
            <div className="rounded-control border border-dashed border-border bg-canvas p-5 text-center">
              <Sparkles className="mx-auto h-5 w-5 text-accent-physical" />
              <div className="mt-2 text-sm font-semibold text-ink-primary">
                Full CNS &amp; Muscle Recovery Day
              </div>
              <p className="mt-1 text-xs text-ink-secondary">
                Hit your clean calorie surplus + {metrics.proteinTargetG}g protein target, log your fasted Sunday weight above, and sleep 8 hours.
              </p>
            </div>
          ) : (
            <>
              {/* Exercise Logger (Calisthenics / Gym / Mobility) */}
              <div className="space-y-2.5">
                {exercises.map((ex) => {
                  const templateMatch = activeDayPlan.exercises.find((t) => t.id === ex.id);
                  return (
                    <div
                      key={ex.id}
                      className={cn(
                        "rounded-control border p-3 transition",
                        ex.completed
                          ? "border-teal-200 bg-accent-physical-soft/60"
                          : "border-border bg-canvas"
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => void handleToggleExercise(ex.id)}
                          className="flex items-start gap-2.5 text-left"
                        >
                          <CheckCircle2
                            className={cn(
                              "mt-0.5 h-4 w-4 shrink-0",
                              ex.completed ? "text-accent-physical" : "text-ink-muted"
                            )}
                          />
                          <div>
                            <div
                              className={cn(
                                "text-sm font-semibold text-ink-primary",
                                ex.completed && "line-through opacity-75"
                              )}
                            >
                              {ex.name}
                            </div>
                            <div className="mt-0.5 font-mono text-[11px] text-ink-secondary">
                              Target: {ex.targetSets} sets × {ex.targetReps}
                            </div>
                            {templateMatch?.cue ? (
                              <p className="mt-0.5 text-[11px] text-ink-muted">
                                {templateMatch.cue}
                              </p>
                            ) : null}
                          </div>
                        </button>

                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 rounded-control border border-border bg-surface px-2 py-1">
                            <span className="text-[10px] text-ink-muted">Sets</span>
                            <button
                              type="button"
                              onClick={() =>
                                void handleUpdateExercise(ex.id, {
                                  completedSets: Math.max(0, ex.completedSets - 1),
                                })
                              }
                              className="px-1 font-mono text-xs font-bold text-ink-secondary hover:text-ink-primary"
                            >
                              −
                            </button>
                            <span className="font-mono text-xs font-semibold text-ink-primary">
                              {ex.completedSets}/{ex.targetSets}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                void handleUpdateExercise(ex.id, {
                                  completedSets: Math.min(ex.targetSets + 2, ex.completedSets + 1),
                                })
                              }
                              className="px-1 font-mono text-xs font-bold text-ink-secondary hover:text-ink-primary"
                            >
                              +
                            </button>
                          </div>

                          <label className="flex items-center gap-1 rounded-control border border-border bg-surface px-2 py-1">
                            <span className="text-[10px] text-ink-muted">
                              {mode === "gym" ? "kg" : "+kg"}
                            </span>
                            <input
                              type="number"
                              step="0.5"
                              min={0}
                              max={300}
                              placeholder="0"
                              value={ex.weightKg ?? ""}
                              onChange={(e) => {
                                const val = e.target.value === "" ? undefined : Number(e.target.value);
                                void handleUpdateExercise(ex.id, { weightKg: val });
                              }}
                              className="w-12 bg-transparent text-right font-mono text-xs font-semibold text-ink-primary outline-none"
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add Custom Exercise */}
              <form
                onSubmit={handleAddExercise}
                className="flex flex-wrap gap-2 border-t border-border pt-3"
              >
                <input
                  type="text"
                  value={newExName}
                  onChange={(e) => setNewExName(e.target.value)}
                  placeholder="Add extra exercise (e.g., Forearm wrist curls, Hanging L-sit)..."
                  className="min-w-0 flex-1 basis-full rounded-control border border-border-strong bg-canvas px-3 py-1.5 text-xs text-ink-primary outline-none focus:border-ink-primary focus:bg-surface sm:basis-auto"
                />
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={newExSets}
                  onChange={(e) => setNewExSets(Number(e.target.value))}
                  aria-label="Target sets"
                  className="w-14 rounded-control border border-border-strong bg-canvas px-2 py-1.5 font-mono text-xs text-ink-primary"
                />
                <input
                  type="text"
                  value={newExReps}
                  onChange={(e) => setNewExReps(e.target.value)}
                  aria-label="Target reps"
                  placeholder="Reps"
                  className="w-20 rounded-control border border-border-strong bg-canvas px-2 py-1.5 font-mono text-xs text-ink-primary"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-control bg-accent-physical px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>
            </>
          )}
        </div>

        {/* Right Column: Clean-Gain Nutrition Checklist + Energy + Cloud Weight Log */}
        <div className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
                <Target className="h-4 w-4 text-accent-physical" />
                Clean-Body Daily Fuel ({nutritionScore}/4)
              </h2>
              <span className="font-mono text-[11px] text-ink-muted">{todayKey}</span>
            </div>
            <p className="mt-0.5 text-xs text-ink-secondary">
              Clean lean surplus builds hard muscle without belly fluff.
            </p>
            <div className="mt-3 space-y-2">
              {(
                [
                  {
                    key: "leanSurplusHit",
                    label: `Clean Calorie Surplus (~${metrics.cleanSurplusKcal} kcal)`,
                  },
                  {
                    key: "proteinTargetHit",
                    label: `Protein Target Hit (${metrics.proteinTargetG}g+ whole foods)`,
                  },
                  { key: "water3L", label: "Hydration (3.0 L Water)" },
                  { key: "sleep7Plus", label: "Deep Recovery Sleep (7.5–8 hours)" },
                ] as const
              ).map((item) => {
                const checked = nutrition[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => void handleToggleNutrition(item.key)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-control border px-3 py-2 text-left text-xs font-medium transition",
                      checked
                        ? "border-teal-200 bg-accent-physical-soft text-accent-physical"
                        : "border-border bg-canvas text-ink-primary hover:border-border-strong"
                    )}
                  >
                    <CheckCircle2
                      className={cn(
                        "h-4 w-4 shrink-0",
                        checked ? "text-accent-physical" : "text-ink-muted"
                      )}
                    />
                    <span className={checked ? "line-through opacity-80" : ""}>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Cloud Weight &amp; Session History
            </h3>
            <div className="mt-2.5 space-y-1.5">
              {recentDays.length === 0 ? (
                <p className="text-xs text-ink-muted">
                  Log today&apos;s workout or morning weight to sync history across PC &amp; Mobile.
                </p>
              ) : (
                recentDays.map((day) => {
                  const exDone = (day.exercises ?? []).filter((e) => e.completed).length;
                  const exTotal = (day.exercises ?? []).length;
                  const summary =
                    day.sessionType === "cycling"
                      ? day.cyclingCompleted
                        ? `Cycling ${day.cyclingKm ?? 0}km`
                        : "Cycling planned"
                      : exTotal > 0
                        ? `${day.trainingModeUsed === "gym" ? "Gym" : "Cal"} ${exDone}/${exTotal}`
                        : "Recovery";
                  return (
                    <div
                      key={day.dateKey}
                      className="flex items-center justify-between gap-2 rounded-control border border-border bg-canvas px-3 py-1.5 text-xs"
                    >
                      <span className="font-mono text-ink-secondary">{day.dateKey}</span>
                      <span className="truncate font-medium text-accent-physical">{summary}</span>
                      <span className="shrink-0 font-mono text-ink-primary">
                        {typeof day.weightKg === "number" ? `${day.weightKg} kg` : "—"}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {recentWeightLogs.length >= 2 ? (
              <div className="mt-3 rounded-control border border-border bg-canvas p-2.5">
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase text-ink-muted">
                  <span>Weight Trend</span>
                  <span className="font-mono text-accent-physical">
                    {recentWeightLogs[0].weightKg} →{" "}
                    {recentWeightLogs[recentWeightLogs.length - 1].weightKg} kg
                  </span>
                </div>
                <div className="flex h-10 items-end gap-1">
                  {recentWeightLogs.map((w) => {
                    const val = w.weightKg ?? activeProfile.startWeightKg;
                    const minW = Math.min(...recentWeightLogs.map((x) => x.weightKg ?? val)) - 1;
                    const maxW = Math.max(...recentWeightLogs.map((x) => x.weightKg ?? val)) + 1;
                    const pct = Math.max(18, Math.round(((val - minW) / Math.max(1, maxW - minW)) * 100));
                    return (
                      <div
                        key={w.dateKey}
                        title={`${w.dateKey}: ${val} kg`}
                        className="flex-1 rounded-t bg-accent-physical/80"
                        style={{ height: `${pct}%` }}
                      />
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
        </>
      )}

      {/* "Gym is Starting" Mode Transition Modal */}
      {showGymModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-modal border border-border bg-surface p-5 shadow-modal">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-control bg-accent-physical-soft text-accent-physical">
                  <Dumbbell className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-ink-primary">
                    {mode === "calisthenics" ? "Gym is Starting" : "Training Phase Settings"}
                  </h3>
                  <p className="text-xs text-ink-secondary">
                    Synced automatically across Windows PC &amp; Android Mobile
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGymModal(false)}
                className="rounded-control p-1 text-ink-muted hover:bg-surface-subtle hover:text-ink-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {mode === "calisthenics" ? (
              <div className="mt-4 space-y-3 text-xs text-ink-secondary">
                <p>
                  Switching to <strong className="text-ink-primary">Gym Mode</strong> adjusts your
                  plan immediately for progressive overload hypertrophy on your{" "}
                  <strong className="text-ink-primary">172 cm frame</strong>:
                </p>
                <ul className="space-y-1.5 rounded-control border border-border bg-canvas p-3 text-ink-primary">
                  <li>• <strong>Mon / Wed / Fri:</strong> Upgrades to 3-Day Compound Gym Split (Squat, Incline DB Press, RDL, Lat Pulldown, Bench Press) with working weight (kg) tracking.</li>
                  <li>• <strong>Tue / Sat:</strong> Keeps your 2 Morning Cycling days calibrated to Zone 2 so leg hypertrophy stays fast.</li>
                  <li>• <strong>Clean Surplus:</strong> Adjusts daily fuel target automatically (+150 kcal for heavy gym demand) to stay lean, never fluffy.</li>
                  <li>• <strong>Zero Data Loss:</strong> All past calisthenics &amp; weight logs stay preserved in Cloud Firestore.</li>
                </ul>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleSwitchTrainingMode("gym")}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-control bg-ink-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800"
                  >
                    <Dumbbell className="h-3.5 w-3.5 text-emerald-300" />
                    Activate Gym Mode Now
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGymModal(false)}
                    className="rounded-control border border-border-strong px-3.5 py-2.5 text-xs font-semibold text-ink-secondary hover:text-ink-primary"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-xs text-ink-secondary">
                <p>
                  You are currently in <strong className="text-ink-primary">Gym Mode</strong>
                  {activeProfile.gymStartedAt
                    ? ` (started ${new Date(activeProfile.gymStartedAt).toLocaleDateString()})`
                    : ""}
                  . Need to train at home or travel for a week? You can switch back to Calisthenics
                  anytime without losing any gym history.
                </p>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleSwitchTrainingMode("calisthenics")}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-control border border-border-strong bg-canvas px-4 py-2.5 text-xs font-semibold text-ink-primary hover:bg-surface-subtle"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Switch Back to Calisthenics
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGymModal(false)}
                    className="rounded-control bg-ink-primary px-4 py-2.5 text-xs font-semibold text-white"
                  >
                    Keep Gym Mode
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
