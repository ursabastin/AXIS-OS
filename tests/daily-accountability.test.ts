import { describe, expect, it } from "vitest";
import {
  buildDidNotDoUpdate,
  getOverduePendingTasks,
  validateDidNotDoSignOff,
} from "@/lib/logic/daily-accountability";
import { computeExecutionMetrics } from "@/lib/logic/money-psychology";
import type { DailyTask, MoneyTask } from "@/types/domain";

describe("Daily Task Overdue Accountability Gate", () => {
  const now = Date.parse("2026-12-06T12:00:00.000Z");

  const sampleTasks: DailyTask[] = [
    {
      id: "1",
      title: "Call electrician",
      requestedBy: "Dad",
      dueAt: "2026-12-06T10:00:00.000Z",
      status: "pending",
      createdAt: "2026-12-06T08:00:00.000Z",
    },
    {
      id: "2",
      title: "Evening groceries",
      requestedBy: "Self",
      dueAt: "2026-12-06T18:00:00.000Z",
      status: "pending",
      createdAt: "2026-12-06T08:00:00.000Z",
    },
    {
      id: "3",
      title: "Already signed missed",
      requestedBy: "Client",
      dueAt: "2026-12-06T09:00:00.000Z",
      status: "did_not_do",
      missedReason: "Forgot",
      signedAt: "2026-12-06T09:30:00.000Z",
      createdAt: "2026-12-06T07:00:00.000Z",
    },
  ];

  it("detects only overdue pending tasks", () => {
    const overdue = getOverduePendingTasks(sampleTasks, now);
    expect(overdue).toHaveLength(1);
    expect(overdue[0].id).toBe("1");
  });

  it("requires an explicit reason before signing as Did Not Do", () => {
    expect(validateDidNotDoSignOff("  ").valid).toBe(false);
    expect(() => buildDidNotDoUpdate("no")).toThrow();
    const update = buildDidNotDoUpdate("Got distracted building instead", "2026-12-06T12:05:00Z");
    expect(update.status).toBe("did_not_do");
    expect(update.missedReason).toBe("Got distracted building instead");
  });
});

describe("Money Anti-Inertia Builder vs Earner Metrics", () => {
  it("flags Builder Procrastination and tracks daily MSU", () => {
    const tasks: MoneyTask[] = [
      {
        id: "m1",
        streamId: "brain-os-social",
        title: "Post Brain OS reel",
        microFirstStep: "Write hook",
        stage: "published",
        actionType: "earner",
        ignitionMinutesCompleted: 10,
        completedAt: "2026-12-06T09:00:00.000Z",
        createdAt: "2026-12-06T08:00:00.000Z",
        updatedAt: "2026-12-06T09:00:00.000Z",
      },
      {
        id: "m2",
        streamId: "nestofpicks",
        title: "Refactor tags",
        microFirstStep: "Open list",
        stage: "done",
        actionType: "builder",
        ignitionMinutesCompleted: 15,
        completedAt: "2026-12-06T10:00:00.000Z",
        createdAt: "2026-12-06T08:00:00.000Z",
        updatedAt: "2026-12-06T10:00:00.000Z",
      },
    ];
    const metrics = computeExecutionMetrics(tasks, "2026-12-06");
    expect(metrics.msuDoneToday).toBe(true);
    expect(metrics.earnerRatioPct).toBe(50);
  });
});
