import { describe, expect, it } from "vitest";
import {
  CALISTHENICS_WEEKLY_PLAN,
  computeBodyMetrics,
  computePhysicalAnalytics,
  DEFAULT_PHYSICAL_PROFILE,
  GYM_WEEKLY_PLAN,
} from "@/data/training-plans";
import { UE58_LEARNING_MODULES } from "@/data/ue58-curriculum";
import { buildCourseAssignmentTask, getCourseAssignmentTaskId } from "@/lib/logic/curriculum-engine";
import {
  getNextMoneyStage,
  normalizeMoneyStage,
  PROJECT_CATALOG,
} from "@/data/project-catalog";
import { computeExecutionMetrics, getTaskHubSection } from "@/lib/logic/money-psychology";
import {
  buildNextRecurringDailyTask,
  canModifyDailyTaskWithoutGate,
  computeAccountabilityIntegrity,
  sortPendingDailyTasks,
} from "@/lib/logic/daily-accountability";
import type { DailyTask, MoneyTask } from "@/types/domain";

describe("Physical Recomposition & 7-Day Calisthenics/Cycling/Gym Engine", () => {
  it("computes lean-gain metrics for 48 kg / 172 cm -> 62 kg in calisthenics and gym modes", () => {
    const calMetrics = computeBodyMetrics(DEFAULT_PHYSICAL_PROFILE);
    expect(calMetrics.bmi).toBeCloseTo(16.2, 1);
    expect(calMetrics.kgRemaining).toBe(14);
    expect(calMetrics.proteinTargetG).toBeGreaterThanOrEqual(96);
    expect(calMetrics.cleanSurplusKcal).toBeGreaterThan(calMetrics.maintenanceKcal);
    expect(calMetrics.milestones).toHaveLength(3);
    expect(calMetrics.milestones[2].weightKg).toBe(62);

    const gymMetrics = computeBodyMetrics({
      ...DEFAULT_PHYSICAL_PROFILE,
      trainingMode: "gym",
    });
    expect(gymMetrics.cleanSurplusKcal).toBeGreaterThan(calMetrics.cleanSurplusKcal);
  });

  it("enforces exact 7-day weekly split: 3 strength + 2 morning cycling + 1 mobility + 1 rest in both modes", () => {
    const countByType = (plan: typeof CALISTHENICS_WEEKLY_PLAN) => {
      const counts: Record<string, number> = {};
      for (const d of plan) counts[d.sessionType] = (counts[d.sessionType] ?? 0) + 1;
      return counts;
    };

    expect(CALISTHENICS_WEEKLY_PLAN).toHaveLength(7);
    const calCounts = countByType(CALISTHENICS_WEEKLY_PLAN);
    expect(calCounts.calisthenics).toBe(3);
    expect(calCounts.cycling).toBe(2);
    expect(calCounts.mobility).toBe(1);
    expect(calCounts.rest).toBe(1);

    expect(GYM_WEEKLY_PLAN).toHaveLength(7);
    const gymCounts = countByType(GYM_WEEKLY_PLAN);
    expect(gymCounts.gym).toBe(3);
    expect(gymCounts.cycling).toBe(2);
    expect(gymCounts.mobility).toBe(1);
    expect(gymCounts.rest).toBe(1);
  });

  it("computes Physical Analytics hit/miss compliance and stretches growth timeline when fuel/recovery is missed", () => {
    // 4 days where workouts are 100% hit, but Surplus & Sleep are missed every day
    const analytics = computePhysicalAnalytics(DEFAULT_PHYSICAL_PROFILE, {
      "2026-12-03": {
        dateKey: "2026-12-03",
        activities: [],
        energyScore: 3,
        sessionType: "cycling",
        cyclingCompleted: true,
        nutritionChecks: {
          leanSurplusHit: false,
          proteinTargetHit: true,
          water3L: true,
          sleep7Plus: false,
        },
        updatedAt: "2026-12-03T10:00:00.000Z",
      },
      "2026-12-04": {
        dateKey: "2026-12-04",
        activities: [],
        energyScore: 3,
        sessionType: "rest",
        nutritionChecks: {
          leanSurplusHit: false,
          proteinTargetHit: true,
          water3L: true,
          sleep7Plus: false,
        },
        updatedAt: "2026-12-04T10:00:00.000Z",
      },
    });

    expect(analytics.totalDaysLogged).toBe(2);
    expect(analytics.workoutPct).toBe(100);
    expect(analytics.fuelRecoveryPct).toBeLessThan(60);
    expect(analytics.extraStretchWeeks).toBeGreaterThan(0);
    expect(analytics.projectedWeeksToTarget).toBeGreaterThan(analytics.idealWeeksToTarget);
  });

  it("builds a locked, non-deletable Task Hub Planned Task from a completed UE 5.8 module", () => {
    const mod = UE58_LEARNING_MODULES[0];
    const task = buildCourseAssignmentTask(mod, "2026-12-06T12:00:00.000Z");
    expect(task.id).toBe(getCourseAssignmentTaskId(mod.id));
    expect(task.lockedFromCurriculum).toBe(true);
    expect(task.sourceModuleId).toBe(mod.id);
    expect(task.sourceStageId).toBe(mod.stageId);
    expect(task.stage).toBe("idea"); // Planned Tasks section
    expect(task.checklist?.length).toBeGreaterThanOrEqual(2);
  });
});

describe("Money Hub 7-Project Catalog (Zero Taglines)", () => {
  it("includes all 7 C:\\Lil-Projects workspaces with clean names (no taglines) and repo-grounded blueprints", () => {
    expect(PROJECT_CATALOG).toHaveLength(7);
    const names = PROJECT_CATALOG.map((p) => p.name);
    expect(names).toEqual([
      "Brain OS",
      "Nest of Picks",
      "Automation",
      "Ursabastin",
      "OmniFlow PRO",
      "Side Hustle",
      "ELEC",
    ]);

    for (const p of PROJECT_CATALOG) {
      expect(p.name.includes("—")).toBe(false);
      expect(p.name.includes("-")).toBe(false);
      expect(p.stages).toHaveLength(4);
      expect(p.blueprints.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("normalizes legacy NestOfPicks stages and totals INR revenue across shipped tasks", () => {
    expect(normalizeMoneyStage("todo")).toBe("idea");
    expect(normalizeMoneyStage("in_progress")).toBe("produce");
    expect(normalizeMoneyStage("done")).toBe("published");
    expect(getNextMoneyStage("todo")).toBe("script");
    expect(getNextMoneyStage("produce")).toBe("published");

    const sampleTasks: MoneyTask[] = [
      {
        id: "t1",
        streamId: "brain-os-social",
        title: "Vault Sale",
        microFirstStep: "Ship reel",
        stage: "published",
        actionType: "earner",
        ignitionMinutesCompleted: 10,
        revenueInr: 999,
        completedAt: "2026-12-06T09:00:00.000Z",
        createdAt: "2026-12-06T08:00:00.000Z",
        updatedAt: "2026-12-06T09:00:00.000Z",
      },
      {
        id: "t2",
        streamId: "nestofpicks",
        title: "PICK #01 Order",
        microFirstStep: "Confirm SKU",
        stage: "done",
        actionType: "earner",
        ignitionMinutesCompleted: 5,
        revenueInr: 1499,
        completedAt: "2026-12-06T09:30:00.000Z",
        createdAt: "2026-12-06T08:30:00.000Z",
        updatedAt: "2026-12-06T09:30:00.000Z",
      },
    ];

    const metrics = computeExecutionMetrics(sampleTasks, "2026-12-06");
    expect(metrics.totalRevenueInr).toBe(2498);
    expect(metrics.finishedCount).toBe(2);
    expect(metrics.runningCount).toBe(0);
    expect(metrics.plannedCount).toBe(0);
    expect(getTaskHubSection({ ...sampleTasks[0], stage: "idea" })).toBe("planned");
    expect(getTaskHubSection({ ...sampleTasks[0], stage: "produce" })).toBe("running");
    expect(getTaskHubSection({ ...sampleTasks[0], stage: "published" })).toBe("finished");
  });
});

describe("Daily Tasks Upgrades & Overdue Guard", () => {
  const baseNow = Date.parse("2026-12-06T10:00:00.000Z");

  it("blocks editing/deleting once a task becomes overdue and permits editing strictly before deadline", () => {
    const futureTask: DailyTask = {
      id: "d1",
      title: "Future commitment",
      requestedBy: "Self",
      dueAt: "2026-12-06T12:00:00.000Z",
      status: "pending",
      priority: "high",
      createdAt: "2026-12-06T09:00:00.000Z",
    };
    const overdueTask: DailyTask = {
      ...futureTask,
      id: "d2",
      dueAt: "2026-12-06T09:30:00.000Z",
    };

    expect(canModifyDailyTaskWithoutGate(futureTask, baseNow)).toBe(true);
    expect(canModifyDailyTaskWithoutGate(overdueTask, baseNow)).toBe(false);
  });

  it("creates tomorrow's recurring task cleanly with sub-steps reset and sorts urgent/overdue first", () => {
    const recurring: DailyTask = {
      id: "r1",
      title: "Morning weigh-in + protein shake",
      requestedBy: "Self",
      dueAt: "2026-12-06T07:00:00.000Z",
      status: "pending",
      priority: "urgent",
      category: "health",
      recurrence: "daily",
      subSteps: [{ id: "s1", label: "Log kg in AxisOS", done: true }],
      createdAt: "2026-12-06T06:00:00.000Z",
    };

    const next = buildNextRecurringDailyTask(recurring, "2026-12-06T10:00:00.000Z");
    expect(next).not.toBeNull();
    expect(next?.dueAt).toBe("2026-12-07T07:00:00.000Z");
    expect(next?.subSteps?.[0].done).toBe(false);

    const normalTask: DailyTask = {
      id: "n1",
      title: "Normal future task",
      requestedBy: "Self",
      dueAt: "2026-12-06T11:00:00.000Z",
      status: "pending",
      priority: "normal",
      createdAt: "2026-12-06T08:00:00.000Z",
    };
    const urgentFuture: DailyTask = {
      ...normalTask,
      id: "u1",
      priority: "urgent",
      dueAt: "2026-12-06T15:00:00.000Z",
    };

    const sorted = sortPendingDailyTasks([normalTask, urgentFuture], baseNow);
    expect(sorted[0].id).toBe("u1");

    const integrity = computeAccountabilityIntegrity([
      { ...normalTask, status: "done" },
      { ...normalTask, id: "d2", status: "done" },
      { ...normalTask, id: "d3", status: "did_not_do" },
      normalTask,
    ]);
    expect(integrity.doneCount).toBe(2);
    expect(integrity.missedCount).toBe(1);
    expect(integrity.integrityPct).toBe(67);
  });
});
