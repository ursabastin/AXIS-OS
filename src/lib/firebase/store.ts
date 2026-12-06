"use client";

import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { getFirebaseClient } from "@/lib/firebase/client";
import type {
  DailyTask,
  LearningModuleProgress,
  MoneyTask,
  PhysicalDayLog,
  PhysicalProfile,
  QuickNote,
} from "@/types/domain";

function getDbOrThrow() {
  const client = getFirebaseClient();
  if (!client) {
    throw new Error("Firebase client is not configured.");
  }
  return client.db;
}

/**
 * Firestore rejects explicit `undefined` values. Recursively strip undefined keys
 * from plain objects while preserving arrays and primitive values.
 */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        cleaned[k] = stripUndefined(v);
      }
    }
    return cleaned as T;
  }
  return value;
}

// --- Daily Tasks ---
export function subscribeDailyTasks(
  uid: string,
  callback: (tasks: DailyTask[]) => void
): Unsubscribe {
  const db = getDbOrThrow();
  const q = query(collection(db, `users/${uid}/dailyTasks`), orderBy("dueAt", "asc"));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ ...(d.data() as DailyTask), id: d.id })));
  });
}

export async function createDailyTask(uid: string, task: Omit<DailyTask, "id">) {
  const db = getDbOrThrow();
  const ref = doc(collection(db, `users/${uid}/dailyTasks`));
  await setDoc(ref, stripUndefined({ ...task, id: ref.id }));
  return ref.id;
}

export async function updateDailyTask(
  uid: string,
  taskId: string,
  patch: Partial<DailyTask>
) {
  const db = getDbOrThrow();
  await updateDoc(
    doc(db, `users/${uid}/dailyTasks/${taskId}`),
    stripUndefined({
      ...patch,
      updatedAt: new Date().toISOString(),
    })
  );
}

export async function deleteDailyTask(uid: string, taskId: string) {
  const db = getDbOrThrow();
  await deleteDoc(doc(db, `users/${uid}/dailyTasks/${taskId}`));
}

// --- Money Tasks (All 7 C:\Lil-Projects Streams) ---
export function subscribeMoneyTasks(
  uid: string,
  callback: (tasks: MoneyTask[]) => void
): Unsubscribe {
  const db = getDbOrThrow();
  const q = query(collection(db, `users/${uid}/moneyTasks`), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ ...(d.data() as MoneyTask), id: d.id })));
  });
}

export async function createMoneyTask(uid: string, task: Omit<MoneyTask, "id">) {
  const db = getDbOrThrow();
  const ref = doc(collection(db, `users/${uid}/moneyTasks`));
  await setDoc(ref, stripUndefined({ ...task, id: ref.id }));
  return ref.id;
}

export async function updateMoneyTask(
  uid: string,
  taskId: string,
  patch: Partial<MoneyTask>
) {
  const db = getDbOrThrow();
  await updateDoc(
    doc(db, `users/${uid}/moneyTasks/${taskId}`),
    stripUndefined({
      ...patch,
      updatedAt: new Date().toISOString(),
    })
  );
}

export async function deleteMoneyTask(uid: string, taskId: string) {
  const db = getDbOrThrow();
  await deleteDoc(doc(db, `users/${uid}/moneyTasks/${taskId}`));
}

export async function upsertCourseAssignmentTask(uid: string, task: MoneyTask) {
  const db = getDbOrThrow();
  await setDoc(doc(db, `users/${uid}/moneyTasks/${task.id}`), stripUndefined(task), {
    merge: true,
  });
}

// --- UE 5.8 Learning Progress ---
export function subscribeLearningProgress(
  uid: string,
  callback: (progressMap: Record<string, LearningModuleProgress>) => void
): Unsubscribe {
  const db = getDbOrThrow();
  return onSnapshot(collection(db, `users/${uid}/learningProgress`), (snap) => {
    const map: Record<string, LearningModuleProgress> = {};
    for (const d of snap.docs) {
      map[d.id] = d.data() as LearningModuleProgress;
    }
    callback(map);
  });
}

export async function upsertLearningProgress(
  uid: string,
  moduleId: string,
  patch: Partial<LearningModuleProgress>
) {
  const db = getDbOrThrow();
  await setDoc(
    doc(db, `users/${uid}/learningProgress/${moduleId}`),
    stripUndefined({
      ...patch,
      moduleId,
      updatedAt: new Date().toISOString(),
    }),
    { merge: true }
  );
}

// --- Physical Recomposition Profile & Daily Logs (100% Cloud Synced PC <-> Mobile) ---
export function subscribePhysicalProfile(
  uid: string,
  callback: (profile: PhysicalProfile | null) => void
): Unsubscribe {
  const db = getDbOrThrow();
  return onSnapshot(doc(db, `users/${uid}/physicalProfile/default`), (snap) => {
    callback(snap.exists() ? (snap.data() as PhysicalProfile) : null);
  });
}

export async function upsertPhysicalProfile(
  uid: string,
  patch: Partial<PhysicalProfile>
) {
  const db = getDbOrThrow();
  await setDoc(
    doc(db, `users/${uid}/physicalProfile/default`),
    stripUndefined({
      ...patch,
      updatedAt: new Date().toISOString(),
    }),
    { merge: true }
  );
}

export function subscribePhysicalLogs(
  uid: string,
  callback: (logs: Record<string, PhysicalDayLog>) => void
): Unsubscribe {
  const db = getDbOrThrow();
  return onSnapshot(collection(db, `users/${uid}/physicalLogs`), (snap) => {
    const map: Record<string, PhysicalDayLog> = {};
    for (const d of snap.docs) {
      map[d.id] = d.data() as PhysicalDayLog;
    }
    callback(map);
  });
}

export async function upsertPhysicalDayLog(uid: string, log: PhysicalDayLog) {
  const db = getDbOrThrow();
  await setDoc(
    doc(db, `users/${uid}/physicalLogs/${log.dateKey}`),
    stripUndefined(log),
    { merge: true }
  );
}

// --- Quick Notes ---
export function subscribeQuickNotes(
  uid: string,
  callback: (notes: QuickNote[]) => void
): Unsubscribe {
  const db = getDbOrThrow();
  const q = query(collection(db, `users/${uid}/notes`), orderBy("updatedAt", "desc"));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ ...(d.data() as QuickNote), id: d.id })));
  });
}

export async function createQuickNote(uid: string, note: Omit<QuickNote, "id">) {
  const db = getDbOrThrow();
  const ref = doc(collection(db, `users/${uid}/notes`));
  await setDoc(ref, stripUndefined({ ...note, id: ref.id }));
  return ref.id;
}

export async function updateQuickNote(
  uid: string,
  noteId: string,
  patch: Partial<QuickNote>
) {
  const db = getDbOrThrow();
  await updateDoc(
    doc(db, `users/${uid}/notes/${noteId}`),
    stripUndefined({
      ...patch,
      updatedAt: new Date().toISOString(),
    })
  );
}

export async function deleteQuickNote(uid: string, noteId: string) {
  const db = getDbOrThrow();
  await deleteDoc(doc(db, `users/${uid}/notes/${noteId}`));
}
