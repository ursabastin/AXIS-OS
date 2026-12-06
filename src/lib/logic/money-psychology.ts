import type { MoneyTask } from "@/types/domain";
import { getTodayDateKey } from "@/lib/utils";

export type TaskHubSection = "planned" | "running" | "finished";

export interface ExecutionMetrics {
  plannedCount: number;
  runningCount: number;
  finishedCount: number;
  earnerCompleted: number;
  builderCompleted: number;
  earnerRatioPct: number;
  msuDoneToday: boolean;
  totalRevenueInr: number;
  diagnosisLabel: string;
}

export function isMoneyTaskShipped(task: MoneyTask): boolean {
  return task.stage === "published" || task.stage === "done";
}

/**
 * Maps any professional task (including legacy Money Hub stages) cleanly into
 * the 3 Task Hub sections: Planned, Running / Ongoing, or Finished.
 */
export function getTaskHubSection(task: MoneyTask): TaskHubSection {
  if (task.stage === "published" || task.stage === "done") return "finished";
  if (task.stage === "produce" || task.stage === "in_progress") return "running";
  return "planned";
}

export function computeExecutionMetrics(
  tasks: MoneyTask[],
  todayDateKey = getTodayDateKey()
): ExecutionMetrics {
  let plannedCount = 0;
  let runningCount = 0;
  let finishedCount = 0;
  let earnerCompleted = 0;
  let builderCompleted = 0;
  let msuDoneToday = false;
  let totalRevenueInr = 0;

  for (const task of tasks) {
    const section = getTaskHubSection(task);
    if (section === "planned") plannedCount += 1;
    else if (section === "running") runningCount += 1;
    else finishedCount += 1;

    if (!isMoneyTaskShipped(task)) continue;
    if (typeof task.revenueInr === "number" && Number.isFinite(task.revenueInr) && task.revenueInr > 0) {
      totalRevenueInr += task.revenueInr;
    }
    if (task.actionType === "earner") {
      earnerCompleted += 1;
      if (task.completedAt && task.completedAt.startsWith(todayDateKey)) {
        msuDoneToday = true;
      }
    } else {
      builderCompleted += 1;
    }
  }

  const totalCompleted = earnerCompleted + builderCompleted;
  const earnerRatioPct =
    totalCompleted === 0 ? 0 : Math.round((earnerCompleted / totalCompleted) * 100);

  let diagnosisLabel = "Plan clearly, start one task at a time, finish cleanly.";
  if (runningCount > 3) {
    diagnosisLabel = "Too many tasks running at once — finish 1 active task before starting another.";
  } else if (runningCount > 0) {
    diagnosisLabel = `${runningCount} professional task${runningCount > 1 ? "s" : ""} actively running.`;
  } else if (finishedCount > 0) {
    diagnosisLabel = `${finishedCount} professional task${finishedCount > 1 ? "s" : ""} finished.`;
  }

  return {
    plannedCount,
    runningCount,
    finishedCount,
    earnerCompleted,
    builderCompleted,
    earnerRatioPct,
    msuDoneToday,
    totalRevenueInr: Math.round(totalRevenueInr),
    diagnosisLabel,
  };
}
