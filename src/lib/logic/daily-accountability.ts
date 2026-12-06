import type { DailyTask, DailyTaskPriority } from "@/types/domain";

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

/**
 * Allows editing, rescheduling, or deleting a task ONLY before its deadline passes.
 * Once a pending task becomes overdue, it cannot be silently edited or deleted —
 * it MUST be resolved through the non-dismissable Accountability Gate.
 */
export function canModifyDailyTaskWithoutGate(task: DailyTask, nowMs = Date.now()): boolean {
  if (task.status !== "pending") return false;
  const dueMs = Date.parse(task.dueAt);
  if (!Number.isFinite(dueMs)) return false;
  return dueMs > nowMs;
}

const PRIORITY_RANK: Record<DailyTaskPriority, number> = {
  urgent: 0,
  high: 1,
  normal: 2,
};

export function sortPendingDailyTasks(tasks: DailyTask[], nowMs = Date.now()): DailyTask[] {
  return [...tasks].sort((a, b) => {
    const aDue = Date.parse(a.dueAt);
    const bDue = Date.parse(b.dueAt);
    const aOverdue = Number.isFinite(aDue) && aDue <= nowMs ? 0 : 1;
    const bOverdue = Number.isFinite(bDue) && bDue <= nowMs ? 0 : 1;
    if (aOverdue !== bOverdue) return aOverdue - bOverdue;

    const aPrio = PRIORITY_RANK[a.priority ?? "normal"];
    const bPrio = PRIORITY_RANK[b.priority ?? "normal"];
    if (aPrio !== bPrio) return aPrio - bPrio;

    return aDue - bDue;
  });
}

export function buildNextRecurringDailyTask(
  task: DailyTask,
  nowIso = new Date().toISOString()
): Omit<DailyTask, "id"> | null {
  if (task.recurrence !== "daily") return null;
  const origDue = new Date(task.dueAt);
  const now = new Date(nowIso);
  const nextDue = new Date(origDue.getTime());
  // Advance by 1 day at a time until strictly in the future
  do {
    nextDue.setDate(nextDue.getDate() + 1);
  } while (nextDue.getTime() <= now.getTime());

  return {
    title: task.title,
    requestedBy: task.requestedBy,
    notes: task.notes,
    dueAt: nextDue.toISOString(),
    status: "pending",
    priority: task.priority ?? "normal",
    category: task.category ?? "general",
    recurrence: "daily",
    subSteps: task.subSteps?.map((s) => ({ ...s, done: false })),
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export interface AccountabilityIntegrityStats {
  pendingCount: number;
  doneCount: number;
  missedCount: number;
  integrityPct: number;
}

export function computeAccountabilityIntegrity(tasks: DailyTask[]): AccountabilityIntegrityStats {
  let pendingCount = 0;
  let doneCount = 0;
  let missedCount = 0;
  for (const t of tasks) {
    if (t.status === "pending") pendingCount += 1;
    else if (t.status === "done") doneCount += 1;
    else if (t.status === "did_not_do") missedCount += 1;
  }
  const resolved = doneCount + missedCount;
  const integrityPct = resolved === 0 ? 100 : Math.round((doneCount / resolved) * 100);
  return { pendingCount, doneCount, missedCount, integrityPct };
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
