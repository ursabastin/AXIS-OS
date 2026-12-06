"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit3,
  Flame,
  Gamepad2,
  ListChecks,
  Lock,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  X,
} from "lucide-react";
import type {
  DailySubStep,
  DailyTaskPriority,
  MoneyTask,
} from "@/types/domain";
import {
  computeExecutionMetrics,
  getTaskHubSection,
  type TaskHubSection,
} from "@/lib/logic/money-psychology";
import { runFrictionBreaker } from "@/lib/ai/gemini-client";
import { TwoMinuteIgnition } from "@/components/money/TwoMinuteIgnition";
import { cn } from "@/lib/utils";

interface MoneyExecutionHubProps {
  tasks: MoneyTask[];
  isMobile: boolean;
  onCreateTask: (task: Omit<MoneyTask, "id">) => Promise<void>;
  onUpdateTask: (taskId: string, patch: Partial<MoneyTask>) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
  onOpenModuleFromTask?: (moduleId: string) => void;
}

const PRIORITY_BADGE: Record<DailyTaskPriority, string> = {
  urgent: "border-red-200 bg-accent-danger-soft text-accent-danger",
  high: "border-amber-200 bg-accent-alert-soft text-accent-alert",
  normal: "border-border bg-surface-subtle text-ink-secondary",
};

const QUICK_PROJECT_CHIPS = ["Brain OS", "Nest of Picks"];

function resolveProjectTag(task: MoneyTask): string | null {
  if (task.projectLabel && task.projectLabel.trim()) return task.projectLabel.trim();
  if (task.streamId === "brain-os-social") return "Brain OS";
  if (task.streamId === "nestofpicks") return "Nest of Picks";
  return null;
}

export function MoneyExecutionHub({
  tasks,
  isMobile,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onOpenModuleFromTask,
}: MoneyExecutionHubProps) {
  const [activeSection, setActiveSection] = useState<TaskHubSection>("planned");
  const [composerOpen, setComposerOpen] = useState(false);

  // Detailed Plan Composer State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectLabel, setProjectLabel] = useState("");
  const [priority, setPriority] = useState<DailyTaskPriority>("normal");
  const [targetOutcome, setTargetOutcome] = useState("");
  const [microFirstStep, setMicroFirstStep] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [draftChecklistText, setDraftChecklistText] = useState("");
  const [saving, setSaving] = useState(false);

  // Card UI state
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editProjectLabel, setEditProjectLabel] = useState("");
  const [editTargetOutcome, setEditTargetOutcome] = useState("");
  const [editPriority, setEditPriority] = useState<DailyTaskPriority>("normal");
  const [editDueDate, setEditDueDate] = useState("");
  const [newStepDrafts, setNewStepDrafts] = useState<Record<string, string>>({});

  const [ignitingTaskId, setIgnitingTaskId] = useState<string | null>(null);
  const [breakingId, setBreakingId] = useState<string | null>(null);

  const metrics = useMemo(() => computeExecutionMetrics(tasks), [tasks]);

  const plannedTasks = useMemo(
    () => tasks.filter((t) => getTaskHubSection(t) === "planned"),
    [tasks]
  );
  const runningTasks = useMemo(
    () => tasks.filter((t) => getTaskHubSection(t) === "running"),
    [tasks]
  );
  const finishedTasks = useMemo(
    () => tasks.filter((t) => getTaskHubSection(t) === "finished"),
    [tasks]
  );
  const pendingCourseAssignments = useMemo(
    () => tasks.filter((t) => t.lockedFromCurriculum && getTaskHubSection(t) !== "finished"),
    [tasks]
  );

  const ignitingTask = useMemo(
    () => tasks.find((t) => t.id === ignitingTaskId) ?? null,
    [tasks, ignitingTaskId]
  );

  const toggleExpanded = (id: string) => {
    setExpandedTaskIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreatePlannedTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const checklist: DailySubStep[] = draftChecklistText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((label, idx) => ({
          id: `step_${Date.now()}_${idx}`,
          label,
          done: false,
        }));

      const cleanProject = projectLabel.trim();
      const streamId =
        cleanProject.toLowerCase() === "nest of picks" ? "nestofpicks" : "brain-os-social";

      await onCreateTask({
        streamId,
        title: title.trim(),
        description: description.trim() || undefined,
        projectLabel: cleanProject || undefined,
        priority,
        targetOutcome: targetOutcome.trim() || undefined,
        checklist: checklist.length > 0 ? checklist : undefined,
        microFirstStep:
          microFirstStep.trim() || `Open workspace and begin step 1 for "${title.trim()}".`,
        stage: "idea", // Planned section
        actionType: "earner",
        ignitionMinutesCompleted: 0,
        dueAt: dueDate ? new Date(`${dueDate}T18:00:00`).toISOString() : undefined,
        createdAt: now,
        updatedAt: now,
      });

      setTitle("");
      setDescription("");
      setProjectLabel("");
      setPriority("normal");
      setTargetOutcome("");
      setMicroFirstStep("");
      setDueDate("");
      setDraftChecklistText("");
      setComposerOpen(false);
      setActiveSection("planned");
    } finally {
      setSaving(false);
    }
  };

  const handleMoveToSection = async (task: MoneyTask, target: TaskHubSection) => {
    if (target === "planned") {
      await onUpdateTask(task.id, { stage: "idea", completedAt: undefined });
    } else if (target === "running") {
      await onUpdateTask(task.id, { stage: "produce", completedAt: undefined });
    } else {
      await onUpdateTask(task.id, {
        stage: "published",
        completedAt: new Date().toISOString(),
      });
    }
  };

  const startEdit = (task: MoneyTask) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description ?? "");
    setEditProjectLabel(resolveProjectTag(task) ?? "");
    setEditTargetOutcome(task.targetOutcome ?? "");
    setEditPriority(task.priority ?? "normal");
    setEditDueDate(task.dueAt ? task.dueAt.slice(0, 10) : "");
  };

  const saveEdit = async (task: MoneyTask) => {
    if (!editTitle.trim()) {
      setEditingTaskId(null);
      return;
    }
    await onUpdateTask(task.id, {
      title: editTitle.trim(),
      description: editDescription.trim() || undefined,
      projectLabel: editProjectLabel.trim() || undefined,
      targetOutcome: editTargetOutcome.trim() || undefined,
      priority: editPriority,
      dueAt: editDueDate ? new Date(`${editDueDate}T18:00:00`).toISOString() : undefined,
    });
    setEditingTaskId(null);
  };

  const handleToggleChecklistStep = async (task: MoneyTask, stepId: string) => {
    const next = (task.checklist ?? []).map((s) =>
      s.id === stepId ? { ...s, done: !s.done } : s
    );
    await onUpdateTask(task.id, { checklist: next });
  };

  const handleAddChecklistStep = async (task: MoneyTask) => {
    const label = (newStepDrafts[task.id] ?? "").trim();
    if (!label) return;
    const next: DailySubStep[] = [
      ...(task.checklist ?? []),
      { id: `step_${Date.now()}`, label, done: false },
    ];
    await onUpdateTask(task.id, { checklist: next });
    setNewStepDrafts((prev) => ({ ...prev, [task.id]: "" }));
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
    const allowFinish = markShipped && !task.lockedFromCurriculum;
    await onUpdateTask(task.id, {
      ignitionMinutesCompleted: (task.ignitionMinutesCompleted ?? 0) + minutesLogged,
      ...(allowFinish
        ? { stage: "published", completedAt: new Date().toISOString() }
        : { stage: "produce" }),
    });
    if (markShipped && task.lockedFromCurriculum && task.sourceModuleId) {
      onOpenModuleFromTask?.(task.sourceModuleId);
    }
  };

  const renderTaskCard = (task: MoneyTask, section: TaskHubSection) => {
    const isLockedAssignment = Boolean(task.lockedFromCurriculum);
    const isEditing = editingTaskId === task.id && !isLockedAssignment;
    const isExpanded = Boolean(expandedTaskIds[task.id] || section === "running");
    const tag = resolveProjectTag(task);
    const taskPriority = task.priority ?? "normal";
    const checklist = task.checklist ?? [];
    const doneSteps = checklist.filter((s) => s.done).length;

    return (
      <div
        key={task.id}
        className={cn(
          "w-full min-w-0 rounded-card border p-3.5 transition",
          isLockedAssignment
            ? "border-indigo-200 bg-accent-learn-soft/25"
            : "border-border bg-canvas hover:border-border-strong"
        )}
      >
        {isEditing ? (
          <div className="space-y-2.5">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Task title"
              className="w-full rounded-control border border-border-strong bg-surface px-2.5 py-1.5 text-sm font-semibold text-ink-primary"
            />
            <textarea
              rows={3}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Detailed plan and explanation..."
              className="w-full rounded-control border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-ink-primary"
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={editProjectLabel}
                onChange={(e) => setEditProjectLabel(e.target.value)}
                placeholder="Project / Tag"
                className="rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink-primary"
              />
              <select
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value as DailyTaskPriority)}
                className="rounded-control border border-border bg-surface px-2 py-1.5 text-xs text-ink-primary"
              >
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
              <input
                type="date"
                value={editDueDate}
                onChange={(e) => setEditDueDate(e.target.value)}
                className="rounded-control border border-border bg-surface px-2 py-1.5 font-mono text-xs text-ink-primary"
              />
            </div>
            <input
              type="text"
              value={editTargetOutcome}
              onChange={(e) => setEditTargetOutcome(e.target.value)}
              placeholder="Target outcome / Definition of done"
              className="w-full rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink-primary"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void saveEdit(task)}
                className="rounded-control bg-ink-primary px-3 py-1.5 text-xs font-semibold text-white"
              >
                Save Plan
              </button>
              <button
                type="button"
                onClick={() => setEditingTaskId(null)}
                className="inline-flex items-center gap-1 rounded-control border border-border px-2.5 py-1.5 text-xs text-ink-secondary"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Meta Row */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {isLockedAssignment ? (
                  <span className="inline-flex items-center gap-1 rounded bg-accent-learn px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    <Lock className="h-2.5 w-2.5" />
                    UE 5.8 Assignment
                  </span>
                ) : null}
                {tag ? (
                  <span className="rounded bg-ink-primary px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    {tag}
                  </span>
                ) : null}
                {task.sourceModuleSection ? (
                  <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] font-medium text-accent-learn">
                    {task.sourceModuleSection}
                  </span>
                ) : null}
                {taskPriority !== "normal" ? (
                  <span
                    className={cn(
                      "rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase",
                      PRIORITY_BADGE[taskPriority]
                    )}
                  >
                    {taskPriority}
                  </span>
                ) : null}
                {task.dueAt ? (
                  <span className="inline-flex items-center gap-1 rounded bg-surface px-1.5 py-0.5 font-mono text-[10px] text-ink-secondary">
                    <Calendar className="h-3 w-3" />
                    {new Date(task.dueAt).toLocaleDateString([], { month: "short", day: "numeric" })}
                  </span>
                ) : null}
                {checklist.length > 0 ? (
                  <span className="rounded bg-surface px-1.5 py-0.5 font-mono text-[10px] text-ink-secondary">
                    {doneSteps}/{checklist.length} steps
                  </span>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {section !== "finished" && !isLockedAssignment ? (
                  <button
                    type="button"
                    onClick={() => startEdit(task)}
                    title="Edit plan & meta"
                    className="rounded p-1 text-ink-muted hover:bg-surface hover:text-ink-primary"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => toggleExpanded(task.id)}
                  title={isExpanded ? "Collapse details" : "Show full plan & meta"}
                  className="rounded p-1 text-ink-muted hover:bg-surface hover:text-ink-primary"
                >
                  {isExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
                {!isLockedAssignment ? (
                  <button
                    type="button"
                    onClick={() => void onDeleteTask(task.id)}
                    title="Delete task"
                    className="rounded p-1 text-ink-muted hover:bg-surface hover:text-accent-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            </div>

            {/* Title */}
            <h3 className="mt-1.5 text-sm font-semibold text-ink-primary">{task.title}</h3>

            {/* Detailed Plan & Meta Details */}
            {task.description ? (
              <p
                className={cn(
                  "mt-1 whitespace-pre-line text-xs leading-relaxed text-ink-secondary",
                  !isExpanded && "line-clamp-3"
                )}
              >
                {task.description}
              </p>
            ) : null}

            {isExpanded ? (
              <div className="mt-2.5 space-y-2 border-t border-border/80 pt-2.5">
                {task.targetOutcome ? (
                  <div className="flex items-start gap-1.5 text-xs text-ink-secondary">
                    <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-money" />
                    <span>
                      <strong className="text-ink-primary">Target Outcome:</strong>{" "}
                      {task.targetOutcome}
                    </span>
                  </div>
                ) : null}

                {task.microFirstStep ? (
                  <div className="text-xs text-ink-muted">
                    <strong className="text-ink-secondary">2-Min Start:</strong>{" "}
                    {task.microFirstStep}
                  </div>
                ) : null}

                {task.subSteps && task.subSteps.length > 0 ? (
                  <ul className="space-y-0.5 rounded-control bg-surface p-2 text-[11px] text-ink-secondary">
                    {task.subSteps.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                ) : null}

                {/* Interactive Checklist */}
                <div className="space-y-1.5">
                  {checklist.map((step) => (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => void handleToggleChecklistStep(task, step.id)}
                      className="flex w-full items-center gap-2 text-left text-xs text-ink-secondary hover:text-ink-primary"
                    >
                      <CheckCircle2
                        className={cn(
                          "h-3.5 w-3.5 shrink-0",
                          step.done ? "text-accent-money" : "text-ink-muted"
                        )}
                      />
                      <span className={step.done ? "line-through opacity-70" : ""}>
                        {step.label}
                      </span>
                    </button>
                  ))}

                  {section !== "finished" ? (
                    <div className="flex items-center gap-1.5 pt-1">
                      <ListChecks className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                      <input
                        type="text"
                        value={newStepDrafts[task.id] ?? ""}
                        onChange={(e) =>
                          setNewStepDrafts((prev) => ({ ...prev, [task.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            void handleAddChecklistStep(task);
                          }
                        }}
                        placeholder="Add step and press Enter..."
                        className="min-w-0 flex-1 bg-transparent text-[11px] text-ink-secondary outline-none placeholder:text-ink-muted"
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* Section-Specific Action Controls */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-2.5">
              {section === "planned" ? (
                <>
                  <button
                    type="button"
                    onClick={() => void handleMoveToSection(task, "running")}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-control bg-ink-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Start Running
                  </button>
                  <button
                    type="button"
                    disabled={breakingId === task.id}
                    onClick={() => void handleFrictionBreaker(task)}
                    title="AI Break into 3 tiny steps"
                    className="inline-flex items-center gap-1 rounded-control border border-indigo-200 bg-accent-learn-soft px-2.5 py-1.5 text-xs font-medium text-accent-learn hover:bg-indigo-100 disabled:opacity-60"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                  </button>
                </>
              ) : section === "running" ? (
                <>
                  <button
                    type="button"
                    onClick={() => setIgnitingTaskId(task.id)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-control bg-accent-money px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Flame className="h-3.5 w-3.5" />
                    Ignite 2m
                  </button>
                  {isLockedAssignment && task.sourceModuleId && onOpenModuleFromTask ? (
                    <button
                      type="button"
                      onClick={() => onOpenModuleFromTask(task.sourceModuleId!)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-control bg-accent-learn px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <Gamepad2 className="h-3.5 w-3.5" />
                      Verify in UE 5.8
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleMoveToSection(task, "finished")}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-control bg-ink-primary px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Finish
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleMoveToSection(task, "planned")}
                    title="Move back to Planned"
                    className="rounded-control border border-border bg-surface p-1.5 text-ink-secondary hover:text-ink-primary"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </>
              ) : (
                <div className="flex w-full items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-accent-money">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Finished
                    {task.completedAt
                      ? ` • ${new Date(task.completedAt).toLocaleDateString([], { month: "short", day: "numeric" })}`
                      : ""}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      placeholder="₹ opt"
                      defaultValue={task.revenueInr ?? ""}
                      onBlur={(e) => {
                        const v = e.target.value.trim() ? Number(e.target.value) : 0;
                        if (Number.isFinite(v) && v >= 0 && v !== (task.revenueInr ?? 0)) {
                          void onUpdateTask(task.id, { revenueInr: v > 0 ? v : undefined });
                        }
                      }}
                      aria-label="Optional INR earned"
                      className="w-16 rounded border border-border bg-surface px-1.5 py-0.5 text-right font-mono text-[11px] text-ink-primary"
                    />
                    {!isLockedAssignment ? (
                      <button
                        type="button"
                        onClick={() => void handleMoveToSection(task, "running")}
                        title="Reopen into Running"
                        className="rounded-control border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-secondary hover:text-ink-primary"
                      >
                        Reopen
                      </button>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Clean Task Hub Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Task Hub</h1>
          <p className="text-xs text-ink-secondary sm:text-sm">
            Professional work only — plan in detail, track running tasks, and archive finished
            deliverables.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setComposerOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-control bg-ink-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
        >
          {composerOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {composerOpen ? "Close Planner" : "Plan New Task"}
        </button>
      </div>

      {/* Connected UE 5.8 Course Assignments Overview (Visible When Any Module Task Is Unlocked) */}
      {pendingCourseAssignments.length > 0 ? (
        <div className="rounded-card border border-indigo-200 bg-accent-learn-soft/50 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink-primary">
              <Gamepad2 className="h-4 w-4 text-accent-learn" />
              <span>
                {pendingCourseAssignments.length} Connected UE 5.8 Assignment
                {pendingCourseAssignments.length === 1 ? "" : "s"} Pending Verification
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-white/80 px-1.5 py-0.5 font-mono text-[10px] text-accent-learn">
                <Lock className="h-2.5 w-2.5" />
                Non-Deletable
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {pendingCourseAssignments.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => a.sourceModuleId && onOpenModuleFromTask?.(a.sourceModuleId)}
                  className="inline-flex items-center gap-1 rounded-control border border-indigo-200 bg-surface px-2 py-1 font-mono text-[11px] font-semibold text-accent-learn hover:bg-indigo-50"
                >
                  {a.projectLabel || a.sourceModuleId}
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Detailed Planned Task Composer */}
      {composerOpen ? (
        <form
          onSubmit={handleCreatePlannedTask}
          className="space-y-3 rounded-card border border-border-strong bg-surface p-4 shadow-card"
        >
          <div className="text-sm font-semibold text-ink-primary">
            Plan New Professional Task
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-medium text-ink-secondary">
              Task Title *
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Ship Brain OS 12-Product Left Sidebar & Checkout Lock"
                className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-3 py-2 text-sm text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
            </label>

            <label className="block text-xs font-medium text-ink-secondary">
              Detailed Plan &amp; Explanation (What this task is about, scope, notes)
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain the full plan, architecture, constraints, and what needs to happen..."
                className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-3 py-2 text-xs leading-relaxed text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
            </label>

            {/* Meta Section */}
            <div className="rounded-control border border-border bg-canvas p-3">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Task Meta
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="block text-[11px] font-medium text-ink-secondary">
                    Project / Tag (Optional)
                    <input
                      type="text"
                      value={projectLabel}
                      onChange={(e) => setProjectLabel(e.target.value)}
                      placeholder="Brain OS, Nest of Picks, Custom..."
                      className="mt-1 w-full rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink-primary"
                    />
                  </label>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {QUICK_PROJECT_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setProjectLabel(chip)}
                        className="rounded border border-border bg-surface px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary hover:border-ink-primary hover:text-ink-primary"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block text-[11px] font-medium text-ink-secondary">
                  Priority
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as DailyTaskPriority)}
                    className="mt-1 w-full rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink-primary"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </label>

                <label className="block text-[11px] font-medium text-ink-secondary">
                  Target Date (Optional)
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="mt-1 w-full rounded-control border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink-primary"
                  />
                </label>

                <label className="block text-[11px] font-medium text-ink-secondary">
                  Target Outcome / Deliverable
                  <input
                    type="text"
                    value={targetOutcome}
                    onChange={(e) => setTargetOutcome(e.target.value)}
                    placeholder="e.g., Live on Vercel + tested"
                    className="mt-1 w-full rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink-primary"
                  />
                </label>
              </div>

              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <label className="block text-[11px] font-medium text-ink-secondary">
                  2-Minute Physical First Step (Optional)
                  <input
                    type="text"
                    value={microFirstStep}
                    onChange={(e) => setMicroFirstStep(e.target.value)}
                    placeholder="Smallest action to break inertia..."
                    className="mt-1 w-full rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink-primary"
                  />
                </label>

                <label className="block text-[11px] font-medium text-ink-secondary">
                  Sub-Steps Checklist (one per line)
                  <textarea
                    rows={2}
                    value={draftChecklistText}
                    onChange={(e) => setDraftChecklistText(e.target.value)}
                    placeholder={"Step 1...\nStep 2..."}
                    className="mt-1 w-full rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs text-ink-primary"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="rounded-control border border-border px-3.5 py-2 text-xs font-semibold text-ink-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-control bg-ink-primary px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-60"
              >
                <Plus className="h-3.5 w-3.5" />
                Save to Planned Tasks
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {/* Mobile Section Tabs (3 Strictly Clean Sections: Planned / Running / Finished) */}
      {isMobile ? (
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: "planned", label: "Planned", count: metrics.plannedCount },
              { id: "running", label: "Running", count: metrics.runningCount },
              { id: "finished", label: "Finished", count: metrics.finishedCount },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-control border py-2 text-xs font-semibold transition",
                activeSection === tab.id
                  ? "border-ink-primary bg-ink-primary text-white"
                  : "border-border bg-surface text-ink-secondary"
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded px-1.5 py-0.5 font-mono text-[10px]",
                  activeSection === tab.id ? "bg-white/20 text-white" : "bg-canvas text-ink-muted"
                )}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {/* Strictly 3 Sections: Planned Tasks | Running / Ongoing | Finished Tasks */}
      <div className={cn("grid gap-4", isMobile ? "grid-cols-1" : "grid-cols-3")}>
        {(!isMobile || activeSection === "planned") && (
          <section className="rounded-card border border-border bg-surface p-4 shadow-card">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <h2 className="text-sm font-semibold text-ink-primary">Planned Tasks</h2>
              <span className="rounded-control bg-canvas px-2 py-0.5 font-mono text-xs text-ink-secondary">
                {plannedTasks.length}
              </span>
            </div>
            <div className="mt-3 space-y-3">
              {plannedTasks.length === 0 ? (
                <p className="rounded-control border border-dashed border-border bg-canvas p-4 text-center text-xs text-ink-muted">
                  No planned tasks yet. Click &ldquo;Plan New Task&rdquo; to write a detailed plan
                  and metadata.
                </p>
              ) : (
                plannedTasks.map((t) => renderTaskCard(t, "planned"))
              )}
            </div>
          </section>
        )}

        {(!isMobile || activeSection === "running") && (
          <section className="rounded-card border border-border bg-surface p-4 shadow-card">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <h2 className="text-sm font-semibold text-ink-primary">Running / Ongoing</h2>
              <span className="rounded-control bg-accent-money-soft px-2 py-0.5 font-mono text-xs font-semibold text-accent-money">
                {runningTasks.length}
              </span>
            </div>
            <div className="mt-3 space-y-3">
              {runningTasks.length === 0 ? (
                <p className="rounded-control border border-dashed border-border bg-canvas p-4 text-center text-xs text-ink-muted">
                  Nothing running right now. Move a Planned Task here when you start executing.
                </p>
              ) : (
                runningTasks.map((t) => renderTaskCard(t, "running"))
              )}
            </div>
          </section>
        )}

        {(!isMobile || activeSection === "finished") && (
          <section className="rounded-card border border-border bg-surface p-4 shadow-card">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <h2 className="text-sm font-semibold text-ink-primary">Finished Tasks</h2>
              <span className="rounded-control bg-canvas px-2 py-0.5 font-mono text-xs text-ink-secondary">
                {finishedTasks.length}
              </span>
            </div>
            <div className="mt-3 space-y-3">
              {finishedTasks.length === 0 ? (
                <p className="rounded-control border border-dashed border-border bg-canvas p-4 text-center text-xs text-ink-muted">
                  Completed professional tasks will archive here with their full plan and outcome.
                </p>
              ) : (
                finishedTasks.map((t) => renderTaskCard(t, "finished"))
              )}
            </div>
          </section>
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
