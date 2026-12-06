"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  BrainOsStage,
  MoneyActionType,
  MoneyStage,
  MoneyStreamId,
  MoneyTask,
  NestOfPicksStage,
} from "@/types/domain";
import { computeExecutionMetrics, isMoneyTaskShipped } from "@/lib/logic/money-psychology";
import { TwoMinuteIgnition } from "@/components/money/TwoMinuteIgnition";
import { cn } from "@/lib/utils";

interface MoneyExecutionHubProps {
  tasks: MoneyTask[];
  isMobile: boolean;
  onCreateTask: (task: Omit<MoneyTask, "id">) => Promise<void>;
  onUpdateTask: (taskId: string, patch: Partial<MoneyTask>) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
}

const BRAIN_OS_STAGES: { id: BrainOsStage; label: string }[] = [
  { id: "idea", label: "Hook / Idea" },
  { id: "script", label: "Script / Outline" },
  { id: "produce", label: "Produce Asset" },
  { id: "published", label: "Published (MSU)" },
];

const NESTOFPICKS_STAGES: { id: NestOfPicksStage; label: string }[] = [
  { id: "todo", label: "To Do" },
  { id: "in_progress", label: "Executing" },
  { id: "done", label: "Done (MSU)" },
];

export function MoneyExecutionHub({
  tasks,
  isMobile,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
}: MoneyExecutionHubProps) {
  const [activeStream, setActiveStream] = useState<MoneyStreamId>("brain-os-social");
  const [title, setTitle] = useState("");
  const [microFirstStep, setMicroFirstStep] = useState("");
  const [actionType, setActionType] = useState<MoneyActionType>("earner");
  const [ignitingTaskId, setIgnitingTaskId] = useState<string | null>(null);
  const [breakingId, setBreakingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const metrics = useMemo(() => computeExecutionMetrics(tasks), [tasks]);
  const streamTasks = useMemo(
    () => tasks.filter((t) => t.streamId === activeStream),
    [tasks, activeStream]
  );

  const nextActionTask = useMemo(() => {
    const active = tasks.filter((t) => !isMoneyTaskShipped(t));
    return active.find((t) => t.actionType === "earner") ?? active[0] ?? null;
  }, [tasks]);

  const ignitingTask = useMemo(
    () => tasks.find((t) => t.id === ignitingTaskId) ?? null,
    [tasks, ignitingTaskId]
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !microFirstStep.trim()) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const initialStage: MoneyStage = activeStream === "brain-os-social" ? "idea" : "todo";
      await onCreateTask({
        streamId: activeStream,
        title: title.trim(),
        microFirstStep: microFirstStep.trim(),
        stage: initialStage,
        actionType,
        ignitionMinutesCompleted: 0,
        createdAt: now,
        updatedAt: now,
      });
      setTitle("");
      setMicroFirstStep("");
    } finally {
      setSaving(false);
    }
  };

  const advanceStage = async (task: MoneyTask) => {
    const order: MoneyStage[] =
      task.streamId === "brain-os-social"
        ? ["idea", "script", "produce", "published"]
        : ["todo", "in_progress", "done"];
    const idx = order.indexOf(task.stage);
    const nextStage = order[Math.min(order.length - 1, idx + 1)];
    const shipped = nextStage === "published" || nextStage === "done";
    await onUpdateTask(task.id, {
      stage: nextStage,
      completedAt: shipped ? new Date().toISOString() : undefined,
    });
  };

  const handleFrictionBreaker = async (task: MoneyTask) => {
    setBreakingId(task.id);
    try {
      const res = await fetch("/api/ai/friction-breaker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: task.title,
          streamId: task.streamId,
          microFirstStep: task.microFirstStep,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { microFirstStep: string; steps: string[] };
        await onUpdateTask(task.id, {
          microFirstStep: data.microFirstStep,
          subSteps: data.steps,
        });
      }
    } finally {
      setBreakingId(null);
    }
  };

  const handleCompleteIgnition = async (
    task: MoneyTask,
    minutesLogged: number,
    markShipped: boolean
  ) => {
    const shippedStage: MoneyStage =
      task.streamId === "brain-os-social" ? "published" : "done";
    await onUpdateTask(task.id, {
      ignitionMinutesCompleted: (task.ignitionMinutesCompleted ?? 0) + minutesLogged,
      ...(markShipped
        ? { stage: shippedStage, completedAt: new Date().toISOString() }
        : {}),
    });
  };

  return (
    <div className="space-y-5">
      {/* Header & Behavioral Psychology Telemetry */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">
            Money Earning &amp; Anti-Inertia Hub
          </h1>
          <p className="text-sm text-ink-secondary">
            Break Builder&apos;s Procrastination: ship 1 Minimum Shipped Unit (MSU) daily via
            2-minute ignition locks.
          </p>
        </div>
      </div>

      {/* Builder vs. Earner Meter */}
      <div className="rounded-card border border-border bg-surface p-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "rounded-control px-2.5 py-1 text-xs font-semibold",
                metrics.msuDoneToday
                  ? "bg-accent-money-soft text-accent-money"
                  : "bg-accent-alert-soft text-accent-alert"
              )}
            >
              {metrics.msuDoneToday ? "Today's MSU Shipped" : "Daily MSU Not Shipped Yet"}
            </span>
            <span className="text-xs text-ink-secondary">{metrics.diagnosisLabel}</span>
          </div>
          <div className="font-mono text-xs text-ink-muted">
            Earner: <strong className="text-accent-money">{metrics.earnerCompleted}</strong> •
            Builder: <strong className="text-ink-primary">{metrics.builderCompleted}</strong> (
            {metrics.earnerRatioPct}% Earner)
          </div>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-control bg-surface-subtle">
          <div
            className="h-full rounded-control bg-accent-money transition-all"
            style={{ width: `${metrics.earnerRatioPct}%` }}
          />
        </div>
      </div>

      {/* Mobile Hero: Single Focus "Next 2-Min Action" Card */}
      {isMobile && nextActionTask ? (
        <div className="rounded-card border border-emerald-200 bg-accent-money-soft p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-accent-money">
            Next 2-Minute Action ({nextActionTask.streamId === "brain-os-social" ? "Brain OS" : "NestOfPicks"})
          </div>
          <div className="mt-1 text-base font-semibold text-ink-primary">
            {nextActionTask.title}
          </div>
          <p className="mt-1 text-xs text-ink-secondary">
            First step: {nextActionTask.microFirstStep}
          </p>
          <button
            type="button"
            onClick={() => setIgnitingTaskId(nextActionTask.id)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-control bg-accent-money px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Flame className="h-4 w-4" />
            Ignite 2-Minute Lock
          </button>
        </div>
      ) : null}

      {/* Stream Selector Tabs: Brain OS Social vs NestOfPicks Standalone */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setActiveStream("brain-os-social")}
          className={cn(
            "rounded-control px-4 py-2 text-sm font-semibold transition",
            activeStream === "brain-os-social"
              ? "bg-ink-primary text-white"
              : "border border-border bg-surface text-ink-secondary hover:text-ink-primary"
          )}
        >
          Brain OS — Social Media Content
        </button>
        <button
          type="button"
          onClick={() => setActiveStream("nestofpicks")}
          className={cn(
            "rounded-control px-4 py-2 text-sm font-semibold transition",
            activeStream === "nestofpicks"
              ? "bg-ink-primary text-white"
              : "border border-border bg-surface text-ink-secondary hover:text-ink-primary"
          )}
        >
          NestOfPicks — Standalone Tasks
        </button>
      </div>

      {/* Add Execution Task Form (Enforces Mandatory <=2-Min Micro First Step) */}
      <form
        onSubmit={handleAdd}
        className="rounded-card border border-border bg-surface p-4 shadow-card"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-ink-secondary">
              {activeStream === "brain-os-social"
                ? "Brain OS Content Piece"
                : "NestOfPicks Standalone Task"}
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  activeStream === "brain-os-social"
                    ? "e.g., 45s Reel: How Brain OS automates my day"
                    : "e.g., Publish 3 curated product picks"
                }
                className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-3 py-2 text-sm text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
            </label>
          </div>
          <div className="md:col-span-5">
            <label className="block text-xs font-medium text-ink-secondary">
              Mandatory &le; 2-Min Physical First Step
              <input
                type="text"
                required
                value={microFirstStep}
                onChange={(e) => setMicroFirstStep(e.target.value)}
                placeholder="e.g., Open hook doc and write 1 raw headline"
                className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-3 py-2 text-sm text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
            </label>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-ink-secondary">
              Action Type
              <select
                value={actionType}
                onChange={(e) => setActionType(e.target.value as MoneyActionType)}
                className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-2.5 py-2 text-sm text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              >
                <option value="earner">Earner (Ship/Sell)</option>
                <option value="builder">Builder (Prep)</option>
              </select>
            </label>
          </div>
          <div className="flex items-end md:col-span-1">
            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-1 rounded-control bg-accent-money px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
        </div>
      </form>

      {/* Pipeline Board (Desktop Multi-Column / Mobile Stacked) */}
      <div
        className={cn(
          "grid gap-4",
          isMobile
            ? "grid-cols-1"
            : activeStream === "brain-os-social"
              ? "grid-cols-4"
              : "grid-cols-3"
        )}
      >
        {(activeStream === "brain-os-social" ? BRAIN_OS_STAGES : NESTOFPICKS_STAGES).map(
          (col) => {
            const colTasks = streamTasks.filter((t) => t.stage === col.id);
            return (
              <div
                key={col.id}
                className="rounded-card border border-border bg-surface p-3.5 shadow-card"
              >
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span className="text-xs font-semibold text-ink-primary">{col.label}</span>
                  <span className="rounded-control bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink-muted">
                    {colTasks.length}
                  </span>
                </div>

                <div className="mt-3 space-y-2.5">
                  {colTasks.length === 0 ? (
                    <p className="rounded-control border border-dashed border-border bg-canvas p-3 text-center text-[11px] text-ink-muted">
                      Empty stage
                    </p>
                  ) : (
                    colTasks.map((task) => {
                      const shipped = isMoneyTaskShipped(task);
                      return (
                        <div
                          key={task.id}
                          className="rounded-control border border-border bg-canvas p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={cn(
                                "rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase",
                                task.actionType === "earner"
                                  ? "bg-accent-money-soft text-accent-money"
                                  : "bg-surface-subtle text-ink-secondary"
                              )}
                            >
                              {task.actionType}
                            </span>
                            <button
                              type="button"
                              onClick={() => onDeleteTask(task.id)}
                              aria-label="Remove task"
                              className="text-ink-muted hover:text-accent-danger"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="mt-1.5 text-sm font-semibold text-ink-primary">
                            {task.title}
                          </div>
                          <p className="mt-1 text-xs text-ink-secondary">
                            2m start: {task.microFirstStep}
                          </p>

                          {task.subSteps && task.subSteps.length > 0 ? (
                            <ul className="mt-2 space-y-0.5 border-t border-border pt-1.5 text-[11px] text-ink-secondary">
                              {task.subSteps.map((s, i) => (
                                <li key={i}>• {s}</li>
                              ))}
                            </ul>
                          ) : null}

                          {!shipped ? (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => setIgnitingTaskId(task.id)}
                                className="inline-flex flex-1 items-center justify-center gap-1 rounded-control bg-accent-money px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                              >
                                <Flame className="h-3.5 w-3.5" />
                                Ignite
                              </button>
                              <button
                                type="button"
                                onClick={() => advanceStage(task)}
                                className="inline-flex items-center gap-1 rounded-control border border-border-strong bg-surface px-2 py-1.5 text-xs font-medium text-ink-primary hover:bg-surface-subtle"
                                title="Move to next stage"
                              >
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={breakingId === task.id}
                                onClick={() => handleFrictionBreaker(task)}
                                title="AI Friction-Breaker: shrink into 3 tiny steps"
                                className="inline-flex items-center gap-1 rounded-control border border-indigo-200 bg-accent-learn-soft px-2 py-1.5 text-xs font-medium text-accent-learn hover:bg-indigo-100 disabled:opacity-60"
                              >
                                <Sparkles className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="mt-2 flex items-center gap-1 text-xs font-semibold text-accent-money">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Shipped ({task.ignitionMinutesCompleted}m logged)
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          }
        )}
      </div>

      <TwoMinuteIgnition
        task={ignitingTask}
        onClose={() => setIgnitingTaskId(null)}
        onCompleteIgnition={handleCompleteIgnition}
        onTriggerFrictionBreaker={handleFrictionBreaker}
        breakingFriction={Boolean(ignitingTask && breakingId === ignitingTask.id)}
      />
    </div>
  );
}
