import type { MoneyTask } from "@/types/domain";
import { getTodayDateKey } from "@/lib/utils";

export interface ExecutionMetrics {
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
 * Calculates Builder vs. Earner ratio, Daily Minimum Shipped Unit (MSU),
 * and logged INR revenue across all projects to expose Builder's Procrastination cleanly.
 */
export function computeExecutionMetrics(
  tasks: MoneyTask[],
  todayDateKey = getTodayDateKey()
): ExecutionMetrics {
  let earnerCompleted = 0;
  let builderCompleted = 0;
  let msuDoneToday = false;
  let totalRevenueInr = 0;

  for (const task of tasks) {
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

  let diagnosisLabel = "Start with one 2-minute revenue-facing action today.";
  if (msuDoneToday && earnerRatioPct >= 50) {
    diagnosisLabel = "Strong execution balance — you are shipping, not just building.";
  } else if (builderCompleted > earnerCompleted && totalCompleted >= 2) {
    diagnosisLabel =
      "Builder's Procrastination alert: prep/building outweighs published earning actions.";
  } else if (msuDoneToday) {
    diagnosisLabel = "Daily Minimum Shipped Unit achieved. Keep the momentum rolling.";
  }

  return {
    earnerCompleted,
    builderCompleted,
    earnerRatioPct,
    msuDoneToday,
    totalRevenueInr: Math.round(totalRevenueInr),
    diagnosisLabel,
  };
}
