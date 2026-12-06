"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Flame, Sparkles, X } from "lucide-react";
import type { MoneyTask } from "@/types/domain";
import { formatSeconds } from "@/lib/utils";

interface TwoMinuteIgnitionProps {
  task: MoneyTask | null;
  onClose: () => void;
  onCompleteIgnition: (task: MoneyTask, minutesLogged: number, markShipped: boolean) => Promise<void>;
  onTriggerFrictionBreaker: (task: MoneyTask) => Promise<void>;
  breakingFriction: boolean;
}

const IGNITION_SECONDS = 120;

export function TwoMinuteIgnition({
  task,
  onClose,
  onCompleteIgnition,
  onTriggerFrictionBreaker,
  breakingFriction,
}: TwoMinuteIgnitionProps) {
  const [remainingSec, setRemainingSec] = useState(IGNITION_SECONDS);
  const [running, setRunning] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setRemainingSec(IGNITION_SECONDS);
    setRunning(true);
  }, [task?.id]);

  useEffect(() => {
    if (!task || !running) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [task, running]);

  if (!task) return null;

  const doneIgnition = remainingSec === 0;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-canvas/95 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-modal border border-border bg-surface p-6 shadow-modal">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-control bg-accent-money-soft px-2.5 py-1 text-xs font-semibold text-accent-money">
            <Flame className="h-3.5 w-3.5" />
            2-Minute Ignition Lock
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-control p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-ink-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2 className="mt-4 text-lg font-semibold text-ink-primary">{task.title}</h2>
        <p className="mt-1 text-xs text-ink-secondary">
          Ignore the full project. Do ONLY the tiny physical action below until the clock hits
          00:00.
        </p>

        <div className="mt-4 rounded-card border border-emerald-200 bg-accent-money-soft p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-accent-money">
            Your Only Job Right Now
          </div>
          <div className="mt-1 text-base font-semibold text-ink-primary">
            {task.microFirstStep}
          </div>
        </div>

        <div className="my-6 text-center">
          <div className="font-mono text-5xl font-bold tracking-tight text-ink-primary">
            {formatSeconds(remainingSec)}
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            {doneIgnition
              ? "Inertia broken! Keep riding momentum or ship it now."
              : "Distractions hidden. Stay on this single step."}
          </p>
        </div>

        {task.subSteps && task.subSteps.length > 0 ? (
          <div className="mb-5 rounded-control border border-border bg-canvas p-3">
            <div className="text-[11px] font-semibold text-ink-secondary">
              5-Minute Momentum Steps
            </div>
            <ul className="mt-1.5 space-y-1 text-xs text-ink-primary">
              {task.subSteps.map((step, idx) => (
                <li key={idx}>• {step}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onCompleteIgnition(task, 2, true);
                onClose();
              } finally {
                setBusy(false);
              }
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-control bg-accent-money px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" />
            Ship / Complete Task
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onCompleteIgnition(task, 2, false);
                onClose();
              } finally {
                setBusy(false);
              }
            }}
            className="rounded-control border border-border-strong bg-surface px-3.5 py-2.5 text-xs font-semibold text-ink-primary hover:bg-surface-subtle"
          >
            Log +2m Progress
          </button>

          <button
            type="button"
            disabled={breakingFriction}
            onClick={() => onTriggerFrictionBreaker(task)}
            className="flex w-full items-center justify-center gap-1.5 rounded-control border border-indigo-200 bg-accent-learn-soft px-3 py-2 text-xs font-semibold text-accent-learn hover:bg-indigo-100 disabled:opacity-60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {breakingFriction
              ? "Shrinking task with AI..."
              : "I'm Still Stuck — Shrink Into 3 Tiny Steps"}
          </button>
        </div>
      </div>
    </div>
  );
}
