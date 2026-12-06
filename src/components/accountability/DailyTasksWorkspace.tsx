"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Plus,
  UserCheck,
  XCircle,
} from "lucide-react";
import type { DailyTask } from "@/types/domain";
import { buildCompletedDailyUpdate } from "@/lib/logic/daily-accountability";

interface DailyTasksWorkspaceProps {
  tasks: DailyTask[];
  isMobile: boolean;
  onAddTask: (task: Omit<DailyTask, "id">) => Promise<void>;
  onUpdateTask: (taskId: string, patch: Partial<DailyTask>) => Promise<void>;
}

export function DailyTasksWorkspace({
  tasks,
  isMobile,
  onAddTask,
  onUpdateTask,
}: DailyTasksWorkspaceProps) {
  const [title, setTitle] = useState("");
  const [requestedBy, setRequestedBy] = useState("");
  const [dueLocal, setDueLocal] = useState(() => {
    const d = new Date(Date.now() + 2 * 60 * 60 * 1000);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const pendingTasks = tasks.filter((t) => t.status === "pending");
  const doneTasks = tasks.filter((t) => t.status === "done");
  const missedTasks = tasks.filter((t) => t.status === "did_not_do");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const dueDate = dueLocal ? new Date(dueLocal) : new Date(Date.now() + 2 * 3600 * 1000);
      await onAddTask({
        title: title.trim(),
        requestedBy: requestedBy.trim() || "Self",
        notes: notes.trim() || undefined,
        dueAt: dueDate.toISOString(),
        status: "pending",
        createdAt: new Date().toISOString(),
      });
      setTitle("");
      setRequestedBy("");
      setNotes("");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Daily Tasks & Accountability</h1>
          <p className="text-sm text-ink-secondary">
            Capture anything someone asks you to do immediately. Missed deadlines trigger a
            mandatory sign-off gate.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium">
          <span className="rounded-control border border-border bg-surface px-2.5 py-1 text-ink-secondary">
            Pending: <strong className="text-ink-primary">{pendingTasks.length}</strong>
          </span>
          <span className="rounded-control border border-emerald-200 bg-accent-money-soft px-2.5 py-1 text-accent-money">
            Done: <strong>{doneTasks.length}</strong>
          </span>
          <span className="rounded-control border border-red-200 bg-accent-danger-soft px-2.5 py-1 text-accent-danger">
            Did Not Do: <strong>{missedTasks.length}</strong>
          </span>
        </div>
      </div>

      {/* Quick Capture Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-card border border-border bg-surface p-4 shadow-card"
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
                placeholder="e.g., Send invoice, call mom, buy router cable..."
                className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-3 py-2 text-sm text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
            </label>
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-ink-secondary">
              Who asked?
              <input
                type="text"
                value={requestedBy}
                onChange={(e) => setRequestedBy(e.target.value)}
                placeholder="Self / Mom / Client..."
                className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-3 py-2 text-sm text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
            </label>
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-ink-secondary">
              Must complete by
              <input
                type="datetime-local"
                value={dueLocal}
                onChange={(e) => setDueLocal(e.target.value)}
                className="mt-1 w-full rounded-control border border-border-strong bg-canvas px-3 py-2 font-mono text-xs text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
              />
            </label>
          </div>
          <div className="flex items-end md:col-span-1">
            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-1 rounded-control bg-ink-primary px-3 py-2 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {isMobile ? "Add Task" : "Add"}
            </button>
          </div>
        </div>
        <div className="mt-2.5">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional context or reminder note..."
            className="w-full rounded-control border border-border bg-canvas px-3 py-1.5 text-xs text-ink-secondary outline-none focus:border-border-strong focus:bg-surface"
          />
        </div>
      </form>

      {/* Main Split: Pending Queue + Accountability Ledger */}
      <div className={isMobile ? "space-y-4" : "grid grid-cols-12 gap-5"}>
        <section
          className={
            isMobile
              ? "rounded-card border border-border bg-surface p-4 shadow-card"
              : "col-span-7 rounded-card border border-border bg-surface p-5 shadow-card"
          }
        >
          <h2 className="text-sm font-semibold text-ink-primary">Active Daily Queue</h2>
          {pendingTasks.length === 0 ? (
            <p className="mt-4 rounded-control border border-dashed border-border bg-canvas p-4 text-center text-xs text-ink-muted">
              No pending daily tasks. Capture anything someone mentions so it never slips.
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {pendingTasks.map((task) => {
                const isPast = Date.parse(task.dueAt) <= Date.now();
                return (
                  <li
                    key={task.id}
                    className="flex items-start justify-between gap-3 rounded-control border border-border bg-canvas p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-ink-primary">{task.title}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                        <span className="inline-flex items-center gap-1">
                          <UserCheck className="h-3.5 w-3.5" />
                          {task.requestedBy}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-mono ${
                            isPast ? "font-semibold text-accent-danger" : ""
                          }`}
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
                    <button
                      type="button"
                      onClick={() => onUpdateTask(task.id, buildCompletedDailyUpdate())}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-control border border-emerald-200 bg-accent-money-soft px-3 py-1.5 text-xs font-semibold text-accent-money hover:bg-emerald-100"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Done
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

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

            {doneTasks.slice(0, 8).map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-2 rounded-control border border-border bg-canvas px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-ink-secondary line-through">
                    {task.title}
                  </div>
                  <div className="text-[11px] text-ink-muted">For: {task.requestedBy}</div>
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
