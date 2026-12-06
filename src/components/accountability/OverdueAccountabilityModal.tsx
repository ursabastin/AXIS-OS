"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, ShieldAlert } from "lucide-react";
import type { DailyTask } from "@/types/domain";
import {
  buildCompletedDailyUpdate,
  buildDidNotDoUpdate,
  validateDidNotDoSignOff,
} from "@/lib/logic/daily-accountability";
import { formatSeconds } from "@/lib/utils";

interface OverdueAccountabilityModalProps {
  overdueTasks: DailyTask[];
  onResolveTask: (taskId: string, patch: Partial<DailyTask>) => Promise<void>;
}

/**
 * Non-dismissable blocking accountability gate.
 * When any daily task passes its due time, the user CANNOT dismiss or escape it:
 * they must either Execute Now (focused timer -> Done) or explicitly Sign as "Did Not Do".
 */
export function OverdueAccountabilityModal({
  overdueTasks,
  onResolveTask,
}: OverdueAccountabilityModalProps) {
  const activeTask = overdueTasks[0];
  const [mode, setMode] = useState<"choose" | "execute" | "sign_missed">("choose");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    setMode("choose");
    setReason("");
    setError(null);
    setElapsedSec(0);
  }, [activeTask?.id]);

  useEffect(() => {
    if (mode !== "execute") return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode]);

  // Block Escape key dismissal while modal is open
  useEffect(() => {
    if (!activeTask) return;
    const blockEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("keydown", blockEsc, true);
    return () => window.removeEventListener("keydown", blockEsc, true);
  }, [activeTask]);

  if (!activeTask) return null;

  const dueLabel = new Date(activeTask.dueAt).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleMarkDone = async () => {
    setSubmitting(true);
    try {
      await onResolveTask(activeTask.id, buildCompletedDailyUpdate());
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignDidNotDo = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateDidNotDoSignOff(reason);
    if (!check.valid) {
      setError(check.error ?? "Reason required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onResolveTask(activeTask.id, buildDidNotDoUpdate(reason));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="overdue-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/45 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-lg rounded-modal border border-border bg-surface p-6 shadow-modal">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-accent-danger-soft text-accent-danger">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-control bg-accent-danger-soft px-2 py-0.5 text-xs font-semibold text-accent-danger">
                Accountability Gate ({overdueTasks.length} overdue)
              </span>
              <span className="font-mono text-xs text-ink-muted">Due {dueLabel}</span>
            </div>
            <h2
              id="overdue-modal-title"
              className="mt-2 text-lg font-semibold text-ink-primary"
            >
              You did not complete this task
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Silent deletion is disabled. Either execute it right now, or explicitly sign it
              as <strong className="font-semibold text-ink-primary">Did Not Do</strong>.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-card border border-border bg-canvas p-4">
          <div className="text-base font-semibold text-ink-primary">{activeTask.title}</div>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
            <span>
              Requested by:{" "}
              <strong className="font-medium text-ink-secondary">
                {activeTask.requestedBy || "Self"}
              </strong>
            </span>
            {activeTask.notes ? <span>• {activeTask.notes}</span> : null}
          </div>
        </div>

        {mode === "choose" && (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMode("execute")}
              className="flex items-center justify-center gap-2 rounded-control bg-accent-money px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <Clock className="h-4 w-4" />
              Execute Now
            </button>
            <button
              type="button"
              onClick={() => setMode("sign_missed")}
              className="flex items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-4 py-2.5 text-sm font-semibold text-ink-primary transition hover:bg-surface-subtle"
            >
              <AlertTriangle className="h-4 w-4 text-accent-alert" />
              Sign as &ldquo;Did Not Do&rdquo;
            </button>
          </div>
        )}

        {mode === "execute" && (
          <div className="mt-5 rounded-card border border-emerald-200 bg-accent-money-soft p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-accent-money">
                Focused Execution Active
              </span>
              <span className="font-mono text-lg font-bold text-ink-primary">
                {formatSeconds(elapsedSec)}
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-secondary">
              Finish the task right now. Once done, check it off below to unlock your workspace.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={handleMarkDone}
                className="flex flex-1 items-center justify-center gap-2 rounded-control bg-accent-money px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                {submitting ? "Saving..." : "Mark Completed"}
              </button>
              <button
                type="button"
                onClick={() => setMode("sign_missed")}
                className="rounded-control border border-border-strong bg-surface px-3 py-2 text-xs font-medium text-ink-secondary hover:bg-surface-subtle"
              >
                Can&apos;t Do It
              </button>
            </div>
          </div>
        )}

        {mode === "sign_missed" && (
          <form onSubmit={handleSignDidNotDo} className="mt-5 space-y-3">
            <label className="block text-xs font-semibold text-ink-secondary">
              Honest Sign-Off — Why didn&apos;t this happen?
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g., Forgot to check reminder, postponed it, ran out of time..."
                className="mt-1.5 w-full rounded-control border border-border-strong bg-surface px-3 py-2 text-sm text-ink-primary outline-none focus:border-ink-primary"
                autoFocus
              />
            </label>
            {error && <p className="text-xs font-medium text-accent-danger">{error}</p>}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-control bg-accent-danger px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {submitting ? "Signing..." : 'Sign & Log as "Did Not Do"'}
              </button>
              <button
                type="button"
                onClick={() => setMode("choose")}
                className="rounded-control border border-border-strong bg-surface px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-surface-subtle"
              >
                Back
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
