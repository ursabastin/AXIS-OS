"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Edit3,
  ListChecks,
  Plus,
  Repeat,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";
import type {
  DailyTask,
  DailyTaskCategory,
  DailyTaskPriority,
  DailyTaskRecurrence,
} from "@/types/domain";
import {
  buildCompletedDailyUpdate,
  buildNextRecurringDailyTask,
  canModifyDailyTaskWithoutGate,
  computeAccountabilityIntegrity,
  sortPendingDailyTasks,
} from "@/lib/logic/daily-accountability";
import { PROJECT_CATALOG } from "@/data/project-catalog";
import { cn, getTodayDateKey } from "@/lib/utils";

interface DailyTasksWorkspaceProps {
  tasks: DailyTask[];
  isMobile: boolean;
  onAddTask: (task: Omit<DailyTask, "id">) => Promise<void>;
  onUpdateTask: (taskId: string, patch: Partial<DailyTask>) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
}

const CATEGORY_OPTIONS: { id: DailyTaskCategory; label: string }[] = [
  { id: "general", label: "General" },
  { id: "physical", label: "Physical" },
  { id: "gamedev", label: "UE 5.8" },
  ...PROJECT_CATALOG.map((p) => ({ id: p.id as DailyTaskCategory, label: p.name })),
];

function getCategoryLabel(cat?: DailyTaskCategory): string {
  if (!cat) return "General";
  return CATEGORY_OPTIONS.find((c) => c.id === cat)?.label ?? cat;
}

function toDatetimeLocalValue(d: Date): string {
  const copy = new Date(d.getTime());
  copy.setMinutes(copy.getMinutes() - copy.getTimezoneOffset());
  return copy.toISOString().slice(0, 16);
}

const PRIORITY_STYLE: Record<DailyTaskPriority, string> = {
  urgent: "border-red-200 bg-accent-danger-soft text-accent-danger",
  high: "border-amber-200 bg-accent-alert-soft text-accent-alert",
  normal: "border-border bg-surface-subtle text-ink-secondary",
};

export function DailyTasksWorkspace({
  tasks,
  isMobile,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
}: DailyTasksWorkspaceProps) {
  const [title, setTitle] = useState("");
  const [requestedBy, setRequestedBy] = useState("");
  const [priority, setPriority] = useState<DailyTaskPriority>("normal");
  const [category, setCategory] = useState<DailyTaskCategory>("general");
  const [recurrence, setRecurrence] = useState<DailyTaskRecurrence>("none");
  const [dueLocal, setDueLocal] = useState(() =>
    toDatetimeLocalValue(new Date(Date.now() + 2 * 60 * 60 * 1000))
  );
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const [filterMode, setFilterMode] = useState<"all" | "today" | "urgent" | "recurring">("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | DailyTaskCategory>("all");

  // Pre-overdue inline editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editPriority, setEditPriority] = useState<DailyTaskPriority>("normal");
  const [editDueLocal, setEditDueLocal] = useState("");

  // Quick sub-step input per task
  const [subStepDrafts, setSubStepDrafts] = useState<Record<string, string>>({});

  const stats = useMemo(() => computeAccountabilityIntegrity(tasks), [tasks]);
  const todayKey = getTodayDateKey();

  const pendingTasks = useMemo(() => {
    const rawPending = tasks.filter((t) => t.status === "pending");
    const filtered = rawPending.filter((t) => {
      if (categoryFilter !== "all" && (t.category ?? "general") !== categoryFilter) {
        return false;
      }
      if (filterMode === "today") {
        return t.dueAt.startsWith(todayKey);
      }
      if (filterMode === "urgent") {
        return (t.priority ?? "normal") === "urgent" || (t.priority ?? "normal") === "high";
      }
      if (filterMode === "recurring") {
        return t.recurrence === "daily";
      }
      return true;
    });
    return sortPendingDailyTasks(filtered);
  }, [tasks, filterMode, categoryFilter, todayKey]);

  const doneTasks = useMemo(() => tasks.filter((t) => t.status === "done"), [tasks]);
  const missedTasks = useMemo(() => tasks.filter((t) => t.status === "did_not_do"), [tasks]);

  const applyQuickDeadline = (preset: "1h" | "3h" | "tonight" | "tomorrow") => {
    const d = new Date();
    if (preset === "1h") d.setHours(d.getHours() + 1);
    else if (preset === "3h") d.setHours(d.getHours() + 3);
    else if (preset === "tonight") {
      d.setHours(21, 0, 0, 0);
      if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
    } else if (preset === "tomorrow") {
      d.setDate(d.getDate() + 1);
      d.setHours(9, 0, 0, 0);
    }
    setDueLocal(toDatetimeLocalValue(d));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const dueDate = dueLocal ? new Date(dueLocal) : new Date(Date.now() + 2 * 3600 * 1000);
      const nowIso = new Date().toISOString();
      await onAddTask({
        title: title.trim(),
        requestedBy: requestedBy.trim() || "Self",
        notes: notes.trim() || undefined,
        dueAt: dueDate.toISOString(),
        status: "pending",
        priority,
        category,
        recurrence,
        createdAt: nowIso,
        updatedAt: nowIso,
      });
      setTitle("");
      setRequestedBy("");
      setNotes("");
      setPriority("normal");
      setRecurrence("none");
    } finally {
      setSaving(false);
    }
  };

  const handleCompleteTask = async (task: DailyTask) => {
    const nowIso = new Date().toISOString();
    await onUpdateTask(task.id, buildCompletedDailyUpdate(nowIso));
    const nextRecurring = buildNextRecurringDailyTask(task, nowIso);
    if (nextRecurring) {
      await onAddTask(nextRecurring);
    }
  };

  const startEditing = (task: DailyTask) => {
    if (!canModifyDailyTaskWithoutGate(task)) return;
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditNotes(task.notes ?? "");
    setEditPriority(task.priority ?? "normal");
    setEditDueLocal(toDatetimeLocalValue(new Date(task.dueAt)));
  };

  const saveEdit = async (task: DailyTask) => {
    if (!canModifyDailyTaskWithoutGate(task) || !editTitle.trim()) {
      setEditingId(null);
      return;
    }
    const nextDue = editDueLocal ? new Date(editDueLocal) : new Date(task.dueAt);
    await onUpdateTask(task.id, {
      title: editTitle.trim(),
      notes: editNotes.trim() || undefined,
      priority: editPriority,
      dueAt: nextDue.toISOString(),
    });
    setEditingId(null);
  };

  const handleAddSubStep = async (task: DailyTask) => {
    const label = (subStepDrafts[task.id] ?? "").trim();
    if (!label) return;
    const nextSteps = [
      ...(task.subSteps ?? []),
      { id: `sub_${Date.now()}`, label, done: false },
    ];
    await onUpdateTask(task.id, { subSteps: nextSteps });
    setSubStepDrafts((prev) => ({ ...prev, [task.id]: "" }));
  };

  const handleToggleSubStep = async (task: DailyTask, subId: string) => {
    const nextSteps = (task.subSteps ?? []).map((s) =>
      s.id === subId ? { ...s, done: !s.done } : s
    );
    await onUpdateTask(task.id, { subSteps: nextSteps });
  };

  return (
    <div className="space-y-5">
      {/* Header + Execution Integrity Counters */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Daily Tasks &amp; Accountability</h1>
          <p className="text-sm text-ink-secondary">
            Capture commitments with priorities, project tags, daily anchors, and sub-steps. Missed
            deadlines still trigger the mandatory sign-off gate.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="inline-flex items-center gap-1 rounded-control border border-border bg-surface px-2.5 py-1 text-ink-primary">
            <ShieldCheck className="h-3.5 w-3.5 text-accent-money" />
            Integrity: <strong className="font-mono">{stats.integrityPct}%</strong>
          </span>
          <span className="rounded-control border border-border bg-surface px-2.5 py-1 text-ink-secondary">
            Pending: <strong className="text-ink-primary">{stats.pendingCount}</strong>
          </span>
          <span className="rounded-control border border-emerald-200 bg-accent-money-soft px-2.5 py-1 text-accent-money">
            Done: <strong>{stats.doneCount}</strong>
          </span>
          <span className="rounded-control border border-red-200 bg-accent-danger-soft px-2.5 py-1 text-accent-danger">
            Did Not Do: <strong>{stats.missedCount}</strong>
          </span>
        </div>
      </div>

      {/* Upgraded Fast Capture Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-card border border-border bg-surface p-4 shadow-card"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <label className="block text-xs font-medium text-ink-secondary">
              What needs to be done?
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Log morning weight, push Brain OS fix, call mom..."
                className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-3 py-2 text-sm text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
            </label>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-ink-secondary">
              Who asked?
              <input
                type="text"
                value={requestedBy}
                onChange={(e) => setRequestedBy(e.target.value)}
                placeholder="Self / Mom..."
                className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-3 py-2 text-sm text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
            </label>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-ink-secondary">
              Priority
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as DailyTaskPriority)}
                className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-2.5 py-2 text-sm text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              >
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </label>
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-ink-secondary">
              Project / Area
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DailyTaskCategory)}
                className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-2.5 py-2 text-sm text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Second Row: Deadline + Quick Presets + Daily Repeat + Notes + Add */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex flex-wrap items-center gap-1.5">
              <input
                type="datetime-local"
                value={dueLocal}
                onChange={(e) => setDueLocal(e.target.value)}
                className="rounded-control border border-border-strong bg-canvas px-2.5 py-1.5 font-mono text-xs text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
              {(
                [
                  { id: "1h", label: "+1h" },
                  { id: "3h", label: "+3h" },
                  { id: "tonight", label: "Tonight 9PM" },
                  { id: "tomorrow", label: "Tom 9AM" },
                ] as const
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => applyQuickDeadline(chip.id)}
                  className="rounded-control border border-border bg-canvas px-2 py-1 text-[11px] font-medium text-ink-secondary hover:border-border-strong hover:text-ink-primary"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-4">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional context or reminder note..."
              className="w-full rounded-control border border-border bg-canvas px-3 py-1.5 text-xs text-ink-secondary outline-none focus:border-border-strong focus:bg-surface"
            />
          </div>

          <div className="flex items-center justify-between gap-2 md:col-span-3">
            <button
              type="button"
              onClick={() => setRecurrence((r) => (r === "daily" ? "none" : "daily"))}
              className={cn(
                "inline-flex items-center gap-1 rounded-control border px-2.5 py-1.5 text-xs font-semibold transition",
                recurrence === "daily"
                  ? "border-indigo-300 bg-accent-learn-soft text-accent-learn"
                  : "border-border bg-canvas text-ink-secondary hover:text-ink-primary"
              )}
              title="Automatically recreate tomorrow when marked Done"
            >
              <Repeat className="h-3.5 w-3.5" />
              {recurrence === "daily" ? "Daily On" : "Repeat"}
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex flex-1 items-center justify-center gap-1 rounded-control bg-ink-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </button>
          </div>
        </div>
      </form>

      {/* Main Split: Active Queue + Accountability Ledger */}
      <div className={isMobile ? "space-y-4" : "grid grid-cols-12 gap-5"}>
        <section
          className={
            isMobile
              ? "rounded-card border border-border bg-surface p-4 shadow-card"
              : "col-span-7 rounded-card border border-border bg-surface p-5 shadow-card"
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <h2 className="text-sm font-semibold text-ink-primary">Active Daily Queue</h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {(["all", "today", "urgent", "recurring"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setFilterMode(m)}
                  className={cn(
                    "rounded-control px-2.5 py-1 text-[11px] font-semibold capitalize transition",
                    filterMode === m
                      ? "bg-ink-primary text-white"
                      : "bg-canvas text-ink-secondary hover:text-ink-primary"
                  )}
                >
                  {m === "today" ? "Due Today" : m}
                </button>
              ))}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as "all" | DailyTaskCategory)}
                aria-label="Filter by area"
                className="rounded-control border border-border bg-canvas px-2 py-1 text-[11px] text-ink-primary"
              >
                <option value="all">All Areas</option>
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {pendingTasks.length === 0 ? (
            <p className="mt-4 rounded-control border border-dashed border-border bg-canvas p-4 text-center text-xs text-ink-muted">
              No matching pending tasks. Capture anything important so nothing slips.
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {pendingTasks.map((task) => {
                const isPast = Date.parse(task.dueAt) <= Date.now();
                const canModify = canModifyDailyTaskWithoutGate(task);
                const isEditing = editingId === task.id;
                const taskPriority = task.priority ?? "normal";

                return (
                  <li
                    key={task.id}
                    className={cn(
                      "rounded-control border p-3",
                      isPast ? "border-red-200 bg-accent-danger-soft/40" : "border-border bg-canvas"
                    )}
                  >
                    {isEditing ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full rounded-control border border-border-strong bg-surface px-2.5 py-1.5 text-sm font-medium text-ink-primary"
                        />
                        <div className="flex flex-wrap gap-2">
                          <select
                            value={editPriority}
                            onChange={(e) => setEditPriority(e.target.value as DailyTaskPriority)}
                            className="rounded-control border border-border-strong bg-surface px-2 py-1 text-xs text-ink-primary"
                          >
                            <option value="normal">Normal</option>
                            <option value="high">High</option>
                            <option value="urgent">Urgent</option>
                          </select>
                          <input
                            type="datetime-local"
                            value={editDueLocal}
                            onChange={(e) => setEditDueLocal(e.target.value)}
                            className="rounded-control border border-border-strong bg-surface px-2 py-1 font-mono text-xs text-ink-primary"
                          />
                        </div>
                        <input
                          type="text"
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          placeholder="Notes..."
                          className="w-full rounded-control border border-border bg-surface px-2.5 py-1 text-xs text-ink-secondary"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => void saveEdit(task)}
                            className="rounded-control bg-ink-primary px-3 py-1 text-xs font-semibold text-white"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="inline-flex items-center gap-1 rounded-control border border-border px-2.5 py-1 text-xs text-ink-secondary"
                          >
                            <X className="h-3 w-3" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {taskPriority !== "normal" ? (
                                <span
                                  className={cn(
                                    "rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase",
                                    PRIORITY_STYLE[taskPriority]
                                  )}
                                >
                                  {taskPriority}
                                </span>
                              ) : null}
                              <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary">
                                {getCategoryLabel(task.category)}
                              </span>
                              {task.recurrence === "daily" ? (
                                <span className="inline-flex items-center gap-0.5 rounded bg-accent-learn-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent-learn">
                                  <Repeat className="h-2.5 w-2.5" />
                                  Daily
                                </span>
                              ) : null}
                            </div>

                            <div className="mt-1 text-sm font-medium text-ink-primary">
                              {task.title}
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-ink-muted">
                              <span className="inline-flex items-center gap-1">
                                <UserCheck className="h-3.5 w-3.5" />
                                {task.requestedBy}
                              </span>
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 font-mono",
                                  isPast && "font-semibold text-accent-danger"
                                )}
                              >
                                <Clock className="h-3.5 w-3.5" />
                                {new Date(task.dueAt).toLocaleString([], {
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>

                            {task.notes ? (
                              <p className="mt-1 text-xs text-ink-secondary">{task.notes}</p>
                            ) : null}
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            {canModify ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startEditing(task)}
                                  title="Edit before deadline"
                                  className="rounded-control p-1.5 text-ink-muted hover:bg-surface hover:text-ink-primary"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void onDeleteTask(task.id)}
                                  title="Delete before deadline"
                                  className="rounded-control p-1.5 text-ink-muted hover:bg-surface hover:text-accent-danger"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => void handleCompleteTask(task)}
                              className="inline-flex items-center gap-1.5 rounded-control border border-emerald-200 bg-accent-money-soft px-3 py-1.5 text-xs font-semibold text-accent-money hover:bg-emerald-100"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Done
                            </button>
                          </div>
                        </div>

                        {/* Inline Sub-Checklist */}
                        <div className="mt-2.5 border-t border-border/70 pt-2">
                          {task.subSteps && task.subSteps.length > 0 ? (
                            <div className="mb-2 space-y-1">
                              {task.subSteps.map((sub) => (
                                <button
                                  key={sub.id}
                                  type="button"
                                  onClick={() => void handleToggleSubStep(task, sub.id)}
                                  className="flex w-full items-center gap-2 text-left text-xs text-ink-secondary hover:text-ink-primary"
                                >
                                  <CheckCircle2
                                    className={cn(
                                      "h-3.5 w-3.5 shrink-0",
                                      sub.done ? "text-accent-money" : "text-ink-muted"
                                    )}
                                  />
                                  <span className={sub.done ? "line-through opacity-70" : ""}>
                                    {sub.label}
                                  </span>
                                </button>
                              ))}
                            </div>
                          ) : null}
                          <div className="flex items-center gap-1.5">
                            <ListChecks className="h-3.5 w-3.5 text-ink-muted" />
                            <input
                              type="text"
                              value={subStepDrafts[task.id] ?? ""}
                              onChange={(e) =>
                                setSubStepDrafts((prev) => ({
                                  ...prev,
                                  [task.id]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  void handleAddSubStep(task);
                                }
                              }}
                              placeholder="Add micro sub-step and press Enter..."
                              className="flex-1 bg-transparent text-[11px] text-ink-secondary outline-none placeholder:text-ink-muted"
                            />
                            {(subStepDrafts[task.id] ?? "").trim() ? (
                              <button
                                type="button"
                                onClick={() => void handleAddSubStep(task)}
                                className="rounded bg-surface px-2 py-0.5 text-[10px] font-semibold text-ink-primary hover:bg-surface-subtle"
                              >
                                Add
                              </button>
                            ) : null}
                          </div>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Accountability Ledger */}
        <section
          className={
            isMobile
              ? "rounded-card border border-border bg-surface p-4 shadow-card"
              : "col-span-5 rounded-card border border-border bg-surface p-5 shadow-card"
          }
        >
          <h2 className="text-sm font-semibold text-ink-primary">
            Accountability Ledger (Done &amp; Signed Missed)
          </h2>
          <div className="mt-3 space-y-2.5">
            {missedTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-control border border-red-200 bg-accent-danger-soft p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-danger">
                    <XCircle className="h-3.5 w-3.5" />
                    Signed &ldquo;Did Not Do&rdquo;
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">
                    {task.signedAt ? new Date(task.signedAt).toLocaleDateString() : ""}
                  </span>
                </div>
                <div className="mt-1 text-sm font-medium text-ink-primary">{task.title}</div>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  Reason: {task.missedReason || "—"}
                </p>
              </div>
            ))}

            {doneTasks.slice(0, 10).map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-2 rounded-control border border-border bg-canvas px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-ink-secondary line-through">
                    {task.title}
                  </div>
                  <div className="text-[11px] text-ink-muted">
                    {getCategoryLabel(task.category)} • For: {task.requestedBy}
                  </div>
                </div>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-money" />
              </div>
            ))}

            {missedTasks.length === 0 && doneTasks.length === 0 && (
              <p className="rounded-control border border-dashed border-border bg-canvas p-4 text-center text-xs text-ink-muted">
                Completed tasks and signed &ldquo;Did Not Do&rdquo; entries appear here permanently.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
