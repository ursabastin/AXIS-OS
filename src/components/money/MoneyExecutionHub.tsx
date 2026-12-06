"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  FolderGit2,
  IndianRupee,
  ListChecks,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  MoneyActionType,
  MoneyStreamId,
  MoneyTask,
} from "@/types/domain";
import {
  getNextMoneyStage,
  getProjectById,
  getProjectName,
  normalizeMoneyStage,
  PROJECT_CATALOG,
  type ProjectBlueprintItem,
} from "@/data/project-catalog";
import { computeExecutionMetrics, isMoneyTaskShipped } from "@/lib/logic/money-psychology";
import { runFrictionBreaker } from "@/lib/ai/gemini-client";
import { TwoMinuteIgnition } from "@/components/money/TwoMinuteIgnition";
import { cn } from "@/lib/utils";

interface MoneyExecutionHubProps {
  tasks: MoneyTask[];
  isMobile: boolean;
  onCreateTask: (task: Omit<MoneyTask, "id">) => Promise<void>;
  onUpdateTask: (taskId: string, patch: Partial<MoneyTask>) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
}

const UNIFIED_ALL_STAGES = [
  { id: "idea" as const, label: "Backlog / Idea" },
  { id: "script" as const, label: "Plan / Script" },
  { id: "produce" as const, label: "Build / Produce" },
  { id: "published" as const, label: "Shipped (MSU)" },
];

export function MoneyExecutionHub({
  tasks,
  isMobile,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
}: MoneyExecutionHubProps) {
  const [selectedView, setSelectedView] = useState<"all" | MoneyStreamId>("brain-os-social");
  const [newTaskStream, setNewTaskStream] = useState<MoneyStreamId>("brain-os-social");
  const [title, setTitle] = useState("");
  const [microFirstStep, setMicroFirstStep] = useState("");
  const [actionType, setActionType] = useState<MoneyActionType>("earner");
  const [revenueInput, setRevenueInput] = useState("");
  const [showBlueprints, setShowBlueprints] = useState(true);
  const [ignitingTaskId, setIgnitingTaskId] = useState<string | null>(null);
  const [breakingId, setBreakingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const activeProject = useMemo(
    () => (selectedView === "all" ? null : getProjectById(selectedView)),
    [selectedView]
  );

  const formStreamId: MoneyStreamId = selectedView === "all" ? newTaskStream : selectedView;
  const formProject = useMemo(() => getProjectById(formStreamId), [formStreamId]);

  const globalMetrics = useMemo(() => computeExecutionMetrics(tasks), [tasks]);

  const visibleTasks = useMemo(
    () => (selectedView === "all" ? tasks : tasks.filter((t) => t.streamId === selectedView)),
    [tasks, selectedView]
  );

  const openCountByProject = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of PROJECT_CATALOG) counts[p.id] = 0;
    for (const t of tasks) {
      if (!isMoneyTaskShipped(t)) {
        counts[t.streamId] = (counts[t.streamId] ?? 0) + 1;
      }
    }
    return counts;
  }, [tasks]);

  const queuedBlueprintIds = useMemo(() => {
    const set = new Set<string>();
    for (const t of tasks) {
      if (t.blueprintId) set.add(t.blueprintId);
    }
    return set;
  }, [tasks]);

  const nextActionTask = useMemo(() => {
    const active = visibleTasks.filter((t) => !isMoneyTaskShipped(t));
    return active.find((t) => t.actionType === "earner") ?? active[0] ?? null;
  }, [visibleTasks]);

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
      const parsedRev = revenueInput.trim() ? Number(revenueInput) : undefined;
      await onCreateTask({
        streamId: formStreamId,
        title: title.trim(),
        microFirstStep: microFirstStep.trim(),
        stage: "idea",
        actionType,
        ignitionMinutesCompleted: 0,
        revenueInr:
          typeof parsedRev === "number" && Number.isFinite(parsedRev) && parsedRev > 0
            ? parsedRev
            : undefined,
        createdAt: now,
        updatedAt: now,
      });
      setTitle("");
      setMicroFirstStep("");
      setRevenueInput("");
    } finally {
      setSaving(false);
    }
  };

  const handleQueueBlueprint = async (streamId: MoneyStreamId, bp: ProjectBlueprintItem) => {
    if (queuedBlueprintIds.has(bp.id)) return;
    const now = new Date().toISOString();
    await onCreateTask({
      streamId,
      title: bp.title,
      microFirstStep: bp.microFirstStep,
      stage: "idea",
      actionType: bp.actionType,
      blueprintId: bp.id,
      ignitionMinutesCompleted: 0,
      createdAt: now,
      updatedAt: now,
    });
  };

  const advanceStage = async (task: MoneyTask) => {
    const nextStage = getNextMoneyStage(task.stage);
    const shipped = nextStage === "published";
    await onUpdateTask(task.id, {
      stage: nextStage,
      completedAt: shipped ? new Date().toISOString() : undefined,
    });
  };

  const handleFrictionBreaker = async (task: MoneyTask) => {
    setBreakingId(task.id);
    try {
      const data = await runFrictionBreaker({
        title: task.title,
        streamId: task.streamId,
        microFirstStep: task.microFirstStep,
      });
      await onUpdateTask(task.id, {
        microFirstStep: data.microFirstStep,
        subSteps: data.steps,
      });
    } finally {
      setBreakingId(null);
    }
  };

  const handleCompleteIgnition = async (
    task: MoneyTask,
    minutesLogged: number,
    markShipped: boolean
  ) => {
    await onUpdateTask(task.id, {
      ignitionMinutesCompleted: (task.ignitionMinutesCompleted ?? 0) + minutesLogged,
      ...(markShipped
        ? { stage: "published", completedAt: new Date().toISOString() }
        : {}),
    });
  };

  const columns = activeProject ? activeProject.stages : UNIFIED_ALL_STAGES;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Money Hub</h1>
          <p className="text-sm text-ink-secondary">
            All 7 workspace projects in one execution pipeline. Ship 1 Minimum Shipped Unit (MSU)
            daily via 2-minute ignition locks.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-control border border-emerald-200 bg-accent-money-soft px-3 py-1.5 font-mono text-xs font-semibold text-accent-money">
          <IndianRupee className="h-3.5 w-3.5" />
          Logged Revenue: ₹{globalMetrics.totalRevenueInr.toLocaleString("en-IN")}
        </div>
      </div>

      {/* Builder vs. Earner Meter */}
      <div className="rounded-card border border-border bg-surface p-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "rounded-control px-2.5 py-1 text-xs font-semibold",
                globalMetrics.msuDoneToday
                  ? "bg-accent-money-soft text-accent-money"
                  : "bg-accent-alert-soft text-accent-alert"
              )}
            >
              {globalMetrics.msuDoneToday ? "Today's MSU Shipped" : "Daily MSU Not Shipped Yet"}
            </span>
            <span className="text-xs text-ink-secondary">{globalMetrics.diagnosisLabel}</span>
          </div>
          <div className="font-mono text-xs text-ink-muted">
            Earner: <strong className="text-accent-money">{globalMetrics.earnerCompleted}</strong> •
            Builder: <strong className="text-ink-primary">{globalMetrics.builderCompleted}</strong> (
            {globalMetrics.earnerRatioPct}% Earner)
          </div>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-control bg-surface-subtle">
          <div
            className="h-full rounded-control bg-accent-money transition-all"
            style={{ width: `${globalMetrics.earnerRatioPct}%` }}
          />
        </div>
      </div>

      {/* Mobile Hero: Single Focus "Next 2-Min Action" Card */}
      {isMobile && nextActionTask ? (
        <div className="rounded-card border border-emerald-200 bg-accent-money-soft p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-accent-money">
            Next 2-Minute Action • {getProjectName(nextActionTask.streamId)}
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

      {/* Clean Project Selector Tabs (STRICTLY NO TAGLINES) */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedView("all")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-control px-3.5 py-2 text-xs font-semibold transition",
            selectedView === "all"
              ? "bg-ink-primary text-white"
              : "border border-border bg-surface text-ink-secondary hover:text-ink-primary"
          )}
        >
          All Projects
          <span
            className={cn(
              "rounded px-1.5 py-0.5 font-mono text-[10px]",
              selectedView === "all" ? "bg-white/20 text-white" : "bg-canvas text-ink-muted"
            )}
          >
            {tasks.filter((t) => !isMoneyTaskShipped(t)).length}
          </span>
        </button>

        {PROJECT_CATALOG.map((project) => {
          const active = selectedView === project.id;
          const count = openCountByProject[project.id] ?? 0;
          return (
            <button
              key={project.id}
              type="button"
              onClick={() => {
                setSelectedView(project.id);
                setNewTaskStream(project.id);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-control px-3.5 py-2 text-xs font-semibold transition",
                active
                  ? "bg-ink-primary text-white"
                  : "border border-border bg-surface text-ink-secondary hover:text-ink-primary"
              )}
            >
              {project.name}
              {count > 0 ? (
                <span
                  className={cn(
                    "rounded px-1.5 py-0.5 font-mono text-[10px]",
                    active ? "bg-white/20 text-white" : "bg-canvas text-ink-muted"
                  )}
                >
                  {count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Repo-Grounded Feature Blueprints for Active Project */}
      {activeProject ? (
        <div className="rounded-card border border-border bg-surface p-4 shadow-card">
          <button
            type="button"
            onClick={() => setShowBlueprints((v) => !v)}
            className="flex w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-accent-money" />
              <span className="text-sm font-semibold text-ink-primary">
                {activeProject.name} — Needed Features &amp; Execution Blueprints
              </span>
              <span className="inline-flex items-center gap-1 rounded-control bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                <FolderGit2 className="h-3 w-3" />
                {activeProject.folderName}
              </span>
            </div>
            {showBlueprints ? (
              <ChevronUp className="h-4 w-4 text-ink-muted" />
            ) : (
              <ChevronDown className="h-4 w-4 text-ink-muted" />
            )}
          </button>

          {showBlueprints ? (
            <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {activeProject.blueprints.map((bp) => {
                const alreadyQueued = queuedBlueprintIds.has(bp.id);
                return (
                  <div
                    key={bp.id}
                    className="flex flex-col justify-between gap-2 rounded-control border border-border bg-canvas p-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase",
                            bp.actionType === "earner"
                              ? "bg-accent-money-soft text-accent-money"
                              : "bg-surface-subtle text-ink-secondary"
                          )}
                        >
                          {bp.actionType}
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-semibold text-ink-primary">{bp.title}</div>
                      <p className="mt-1 text-[11px] text-ink-secondary">{bp.whyNeeded}</p>
                      <p className="mt-1 text-[11px] text-ink-muted">
                        <strong>2m start:</strong> {bp.microFirstStep}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={alreadyQueued}
                      onClick={() => void handleQueueBlueprint(activeProject.id, bp)}
                      className={cn(
                        "inline-flex items-center justify-center gap-1 rounded-control px-2.5 py-1.5 text-xs font-semibold transition",
                        alreadyQueued
                          ? "border border-emerald-200 bg-accent-money-soft text-accent-money"
                          : "bg-ink-primary text-white hover:bg-neutral-800"
                      )}
                    >
                      {alreadyQueued ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          In Pipeline
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          Queue Into Pipeline
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Add Execution Task Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-card border border-border bg-surface p-4 shadow-card"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {selectedView === "all" ? (
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-ink-secondary">
                Project
                <select
                  value={newTaskStream}
                  onChange={(e) => setNewTaskStream(e.target.value as MoneyStreamId)}
                  className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-2.5 py-2 text-sm text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
                >
                  {PROJECT_CATALOG.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : null}

          <div className={selectedView === "all" ? "md:col-span-3" : "md:col-span-4"}>
            <label className="block text-xs font-medium text-ink-secondary">
              {formProject.name} Task
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={formProject.placeholderTask}
                className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-3 py-2 text-sm text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
            </label>
          </div>

          <div className={selectedView === "all" ? "md:col-span-3" : "md:col-span-4"}>
            <label className="block text-xs font-medium text-ink-secondary">
              Mandatory &le; 2-Min Physical First Step
              <input
                type="text"
                required
                value={microFirstStep}
                onChange={(e) => setMicroFirstStep(e.target.value)}
                placeholder={formProject.placeholderMicroStep}
                className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-3 py-2 text-sm text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
            </label>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-ink-secondary">
              Type &amp; ₹ (Opt)
              <div className="mt-1 flex gap-1.5">
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as MoneyActionType)}
                  className="w-full rounded-control border border-border-strong bg-canvas px-2 py-2 text-xs text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
                >
                  <option value="earner">Earner</option>
                  <option value="builder">Builder</option>
                </select>
                <input
                  type="number"
                  min={0}
                  value={revenueInput}
                  onChange={(e) => setRevenueInput(e.target.value)}
                  placeholder="₹"
                  title="Optional expected or earned INR"
                  className="w-16 rounded-control border border-border-strong bg-canvas px-2 py-2 font-mono text-xs text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
                />
              </div>
            </label>
          </div>

          <div className="flex items-end md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-1 rounded-control bg-accent-money px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </button>
          </div>
        </div>
      </form>

      {/* 4-Stage Pipeline Board */}
      <div className={cn("grid gap-4", isMobile ? "grid-cols-1" : "grid-cols-4")}>
        {columns.map((col) => {
          const colTasks = visibleTasks.filter((t) => normalizeMoneyStage(t.stage) === col.id);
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
                          <div className="flex flex-wrap items-center gap-1">
                            {selectedView === "all" ? (
                              <span className="rounded bg-ink-primary px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                {getProjectName(task.streamId)}
                              </span>
                            ) : null}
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
                            {typeof task.revenueInr === "number" && task.revenueInr > 0 ? (
                              <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-accent-money">
                                ₹{task.revenueInr.toLocaleString("en-IN")}
                              </span>
                            ) : null}
                          </div>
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
                          <div className="mt-2 flex items-center justify-between gap-2 text-xs font-semibold text-accent-money">
                            <span className="inline-flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Shipped ({task.ignitionMinutesCompleted}m)
                            </span>
                            {task.actionType === "earner" ? (
                              <input
                                type="number"
                                min={0}
                                placeholder="+₹"
                                defaultValue={task.revenueInr ?? ""}
                                onBlur={(e) => {
                                  const v = e.target.value.trim() ? Number(e.target.value) : 0;
                                  if (Number.isFinite(v) && v >= 0 && v !== (task.revenueInr ?? 0)) {
                                    void onUpdateTask(task.id, { revenueInr: v > 0 ? v : undefined });
                                  }
                                }}
                                aria-label="Log INR revenue"
                                className="w-20 rounded border border-emerald-200 bg-surface px-1.5 py-0.5 text-right font-mono text-[11px] text-ink-primary"
                              />
                            ) : null}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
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
