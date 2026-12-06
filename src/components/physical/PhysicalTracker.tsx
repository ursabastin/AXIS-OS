"use client";

import React, { useState } from "react";
import { Activity, CheckCircle2, Flame, Plus } from "lucide-react";
import type { PhysicalActivityItem, PhysicalDayLog } from "@/types/domain";
import { getTodayDateKey } from "@/lib/utils";

interface PhysicalTrackerProps {
  logs: Record<string, PhysicalDayLog>;
  onSaveDayLog: (log: PhysicalDayLog) => Promise<void>;
}

const DEFAULT_ACTIVITIES: PhysicalActivityItem[] = [
  { id: "walk", label: "20-min Brisk Walk / Sunlight", minutes: 20, completed: false },
  { id: "strength", label: "Strength / Bodyweight Session", minutes: 30, completed: false },
  { id: "posture", label: "Dev Posture & Mobility Reset", minutes: 10, completed: false },
];

export function PhysicalTracker({ logs, onSaveDayLog }: PhysicalTrackerProps) {
  const todayKey = getTodayDateKey();
  const todayLog: PhysicalDayLog = logs[todayKey] ?? {
    dateKey: todayKey,
    activities: DEFAULT_ACTIVITIES,
    energyScore: 3,
    updatedAt: new Date().toISOString(),
  };

  const [newLabel, setNewLabel] = useState("");
  const [newMinutes, setNewMinutes] = useState(15);

  const toggleActivity = async (id: string) => {
    const updated: PhysicalDayLog = {
      ...todayLog,
      activities: todayLog.activities.map((a) =>
        a.id === id ? { ...a, completed: !a.completed } : a
      ),
      updatedAt: new Date().toISOString(),
    };
    await onSaveDayLog(updated);
  };

  const setEnergy = async (score: number) => {
    await onSaveDayLog({
      ...todayLog,
      energyScore: score,
      updatedAt: new Date().toISOString(),
    });
  };

  const addCustomActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    await onSaveDayLog({
      ...todayLog,
      activities: [
        ...todayLog.activities,
        {
          id: `act_${Date.now()}`,
          label: newLabel.trim(),
          minutes: Math.max(5, Number(newMinutes) || 15),
          completed: false,
        },
      ],
      updatedAt: new Date().toISOString(),
    });
    setNewLabel("");
  };

  const completedMins = todayLog.activities
    .filter((a) => a.completed)
    .reduce((sum, a) => sum + a.minutes, 0);

  const recentDays = Object.values(logs)
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
    .slice(0, 7);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">
            Physical Activities &amp; Energy
          </h1>
          <p className="text-sm text-ink-secondary">
            Physical energy directly fuels execution consistency in Money Hub and UE 5.8 sessions.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-control border border-teal-200 bg-accent-physical-soft px-3 py-1.5 font-mono text-xs font-semibold text-accent-physical">
          <Flame className="h-3.5 w-3.5" />
          Today: {completedMins} mins logged
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
        <div className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card md:col-span-7">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
            <Activity className="h-4 w-4 text-accent-physical" />
            Today&apos;s Movement Checklist ({todayKey})
          </h2>

          <div className="space-y-2">
            {todayLog.activities.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleActivity(item.id)}
                className={`flex w-full items-center justify-between rounded-control border px-3.5 py-2.5 text-left transition ${
                  item.completed
                    ? "border-teal-200 bg-accent-physical-soft"
                    : "border-border bg-canvas hover:border-border-strong"
                }`}
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-ink-primary">
                  <CheckCircle2
                    className={`h-4 w-4 ${
                      item.completed ? "text-accent-physical" : "text-ink-muted"
                    }`}
                  />
                  <span className={item.completed ? "line-through opacity-75" : ""}>
                    {item.label}
                  </span>
                </span>
                <span className="font-mono text-xs text-ink-secondary">{item.minutes}m</span>
              </button>
            ))}
          </div>

          <form onSubmit={addCustomActivity} className="flex gap-2 border-t border-border pt-3">
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Add custom activity (e.g., Jump rope, Stretching)..."
              className="flex-1 rounded-control border border-border-strong bg-canvas px-3 py-1.5 text-xs text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
            />
            <input
              type="number"
              min={5}
              max={180}
              value={newMinutes}
              onChange={(e) => setNewMinutes(Number(e.target.value))}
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
        </div>

        <div className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card md:col-span-5">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Daily Physical Energy</h2>
            <p className="mt-0.5 text-xs text-ink-secondary">
              Rate how energized you feel today (1 = drained, 5 = peak).
            </p>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((score) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => setEnergy(score)}
                  className={`rounded-control border py-2 font-mono text-sm font-semibold transition ${
                    todayLog.energyScore === score
                      ? "border-accent-physical bg-accent-physical text-white"
                      : "border-border bg-canvas text-ink-primary hover:border-border-strong"
                  }`}
                >
                  {score}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Recent 7 Days
            </h3>
            <div className="mt-2.5 space-y-2">
              {recentDays.length === 0 ? (
                <p className="text-xs text-ink-muted">Check off an activity to start logging.</p>
              ) : (
                recentDays.map((day) => {
                  const mins = day.activities
                    .filter((a) => a.completed)
                    .reduce((s, a) => s + a.minutes, 0);
                  return (
                    <div
                      key={day.dateKey}
                      className="flex items-center justify-between rounded-control border border-border bg-canvas px-3 py-2 text-xs"
                    >
                      <span className="font-mono text-ink-secondary">{day.dateKey}</span>
                      <span className="font-semibold text-accent-physical">{mins} min</span>
                      <span className="font-mono text-ink-muted">Energy {day.energyScore}/5</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
