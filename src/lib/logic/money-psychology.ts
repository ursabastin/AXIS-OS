import type { MoneyTask } from "@/types/domain";
import { getTodayDateKey } from "@/lib/utils";

export interface ExecutionMetrics {
  earnerCompleted: number;
  builderCompleted: number;
  earnerRatioPct: number;
  msuDoneToday: boolean;
  diagnosisLabel: string;
}

export function isMoneyTaskShipped(task: MoneyTask): boolean {
  return task.stage === "published" || task.stage === "done";
}

/**
 * Calculates Builder vs. Earner ratio and Daily Minimum Shipped Unit (MSU)
 * to expose "Productive Procrastination" gently and clearly.
 */
export function computeExecutionMetrics(
  tasks: MoneyTask[],
  todayDateKey = getTodayDateKey()
): ExecutionMetrics {
  let earnerCompleted = 0;
  let builderCompleted = 0;
  let msuDoneToday = false;

  for (const task of tasks) {
    if (!isMoneyTaskShipped(task)) continue;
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
    diagnosisLabel,
  };
}
