import type { DailyTask } from "@/types/domain";

/**
 * Returns all pending daily tasks whose due timestamp has passed.
 * Sorted oldest-overdue first so the most urgent slip is confronted immediately.
 */
export function getOverduePendingTasks(tasks: DailyTask[], nowMs = Date.now()): DailyTask[] {
  return tasks
    .filter((task) => {
      if (task.status !== "pending") return false;
      const dueMs = Date.parse(task.dueAt);
      return Number.isFinite(dueMs) && dueMs <= nowMs;
    })
    .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt));
}

export interface DidNotDoValidation {
  valid: boolean;
  error?: string;
}

/**
 * Enforces an explicit, honest accountability sign-off rather than silent deletion.
 */
export function validateDidNotDoSignOff(reason: string): DidNotDoValidation {
  const cleaned = reason.trim();
  if (cleaned.length < 4) {
    return {
      valid: false,
      error: "Write a brief honest reason (at least 4 characters) to sign as 'Did Not Do'.",
    };
  }
  return { valid: true };
}

export function buildDidNotDoUpdate(
  reason: string,
  nowIso = new Date().toISOString()
): Pick<DailyTask, "status" | "missedReason" | "signedAt"> {
  const check = validateDidNotDoSignOff(reason);
  if (!check.valid) {
    throw new Error(check.error);
  }
  return {
    status: "did_not_do",
    missedReason: reason.trim(),
    signedAt: nowIso,
  };
}

export function buildCompletedDailyUpdate(
  nowIso = new Date().toISOString()
): Pick<DailyTask, "status" | "completedAt"> {
  return {
    status: "done",
    completedAt: nowIso,
  };
}
