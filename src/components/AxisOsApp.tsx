"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useAxisAuth } from "@/context/AxisAuthContext";
import {
  createDailyTask,
  createMoneyTask,
  createQuickNote,
  deleteDailyTask,
  deleteMoneyTask,
  deleteQuickNote,
  subscribeDailyTasks,
  subscribeLearningProgress,
  subscribeMoneyTasks,
  subscribePhysicalLogs,
  subscribePhysicalProfile,
  subscribeQuickNotes,
  updateDailyTask,
  updateMoneyTask,
  updateQuickNote,
  upsertCourseAssignmentTask,
  upsertLearningProgress,
  upsertPhysicalDayLog,
  upsertPhysicalProfile,
} from "@/lib/firebase/store";
import { UE58_LEARNING_MODULES } from "@/data/ue58-curriculum";
import {
  buildCourseAssignmentTask,
  evaluateModuleReadiness,
  getCourseAssignmentTaskId,
} from "@/lib/logic/curriculum-engine";
import { getOverduePendingTasks } from "@/lib/logic/daily-accountability";
import { computeExecutionMetrics } from "@/lib/logic/money-psychology";
import type {
  ActiveTab,
  DailyTask,
  LearningModuleProgress,
  MoneyTask,
  PhysicalDayLog,
  PhysicalProfile,
  QuickNote,
} from "@/types/domain";
import { DesktopShell } from "@/components/shells/DesktopShell";
import { MobileShell } from "@/components/shells/MobileShell";
import { OverdueAccountabilityModal } from "@/components/accountability/OverdueAccountabilityModal";
import { DailyTasksWorkspace } from "@/components/accountability/DailyTasksWorkspace";
import { MoneyExecutionHub } from "@/components/money/MoneyExecutionHub";
import { LearningStudio } from "@/components/learning/LearningStudio";
import { PhysicalTracker } from "@/components/physical/PhysicalTracker";
import { NotesWorkspace } from "@/components/notes/NotesWorkspace";
import { SecurityDevicesPanel } from "@/components/security/SecurityDevicesPanel";
import { formatSeconds } from "@/lib/utils";

const LOCAL_VERIFIER_URL = "http://127.0.0.1:47891";

export function AxisOsApp() {
  const { user, deviceId, uidLockConfigured, signOutOwner } = useAxisAuth();
  const uid = user?.uid ?? "";
  const ownerEmail = user?.email ?? "";

  const [isMobile, setIsMobile] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("today");
  const [focusedModuleId, setFocusedModuleId] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [localVerifierOnline, setLocalVerifierOnline] = useState(false);

  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>([]);
  const [moneyTasks, setMoneyTasks] = useState<MoneyTask[]>([]);
  const [learningProgress, setLearningProgress] = useState<
    Record<string, LearningModuleProgress>
  >({});
  const [physicalProfile, setPhysicalProfile] = useState<PhysicalProfile | null>(null);
  const [physicalLogs, setPhysicalLogs] = useState<Record<string, PhysicalDayLog>>({});
  const [notes, setNotes] = useState<QuickNote[]>([]);

  // Viewport detection for dedicated Desktop vs. Mobile shells
  useEffect(() => {
    const syncViewport = () => setIsMobile(window.innerWidth < 1024);
    syncViewport();
    window.addEventListener("resize", syncViewport);
    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  // 30-second clock tick so overdue daily tasks immediately trigger the accountability gate
  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  // Check Windows Local UE 5.8 Verifier via direct Electron IPC (instant) or HTTP fallback
  useEffect(() => {
    if (isMobile) return;
    let cancelled = false;
    const ping = async () => {
      try {
        if (window.axisDesktop?.checkUeHealth) {
          const res = await window.axisDesktop.checkUeHealth();
          if (!cancelled) setLocalVerifierOnline(Boolean(res?.ok));
          return;
        }
        const res = await fetch(`${LOCAL_VERIFIER_URL}/health`, { method: "GET" });
        if (!cancelled) setLocalVerifierOnline(res.ok);
      } catch {
        if (!cancelled) setLocalVerifierOnline(false);
      }
    };
    void ping();
    const id = window.setInterval(() => void ping(), 15_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [isMobile]);

  // Real-time Firestore subscriptions strictly scoped to users/{uid}
  useEffect(() => {
    if (!uid) return;
    const unsubs = [
      subscribeDailyTasks(uid, setDailyTasks),
      subscribeMoneyTasks(uid, setMoneyTasks),
      subscribeLearningProgress(uid, setLearningProgress),
      subscribePhysicalProfile(uid, setPhysicalProfile),
      subscribePhysicalLogs(uid, setPhysicalLogs),
      subscribeQuickNotes(uid, setNotes),
    ];
    return () => {
      for (const u of unsubs) u();
    };
  }, [uid]);

  // Seamless Two-Way Sync: Completing a UE 5.8 module's videos + guide auto-queues a
  // non-deletable assignment in Task Hub -> Planned Tasks, and verifying auto-finishes it.
  useEffect(() => {
    if (!uid) return;
    const taskById = new Map(moneyTasks.map((t) => [t.id, t]));
    const nowIso = new Date().toISOString();

    for (const mod of UE58_LEARNING_MODULES) {
      const prog = learningProgress[mod.id];
      if (!prog) continue;
      const readiness = evaluateModuleReadiness(mod, prog);
      const taskId = getCourseAssignmentTaskId(mod.id);
      const existing = taskById.get(taskId);

      if (prog.status === "verified") {
        if (existing && existing.stage !== "published" && existing.stage !== "done") {
          void updateMoneyTask(uid, taskId, {
            stage: "published",
            completedAt: prog.verifiedAt ?? nowIso,
          });
        }
      } else if (readiness.readyForVerification && !existing) {
        void upsertCourseAssignmentTask(uid, buildCourseAssignmentTask(mod, nowIso));
      }
    }
  }, [uid, learningProgress, moneyTasks]);

  const overdueTasks = useMemo(
    () => getOverduePendingTasks(dailyTasks, nowTick),
    [dailyTasks, nowTick]
  );

  const moneyMetrics = useMemo(() => computeExecutionMetrics(moneyTasks), [moneyTasks]);
  const pendingDailyCount = useMemo(
    () => dailyTasks.filter((t) => t.status === "pending").length,
    [dailyTasks]
  );

  const handleQuickCaptureDaily = useCallback(() => {
    setActiveTab("today");
  }, []);

  const handleOpenModuleFromTask = useCallback((moduleId: string) => {
    setFocusedModuleId(moduleId);
    setActiveTab("learn");
  }, []);

  const handleCreateTimestampNote = useCallback(
    async (moduleId: string, moduleTitle: string, timestampSec: number) => {
      if (!uid) return;
      const now = new Date().toISOString();
      await createQuickNote(uid, {
        title: `${moduleId} @ ${formatSeconds(timestampSec)}`,
        contentMd: `### ${moduleTitle}\nPinned at **${formatSeconds(timestampSec)}**\n\n- `,
        domain: "gamedev",
        linkedModuleId: moduleId,
        videoTimestampSec: timestampSec,
        createdAt: now,
        updatedAt: now,
      });
      setActiveTab("notes");
    },
    [uid]
  );

  const activeView = (
    <>
      {activeTab === "today" && (
        <DailyTasksWorkspace
          tasks={dailyTasks}
          isMobile={isMobile}
          onAddTask={async (task) => {
            await createDailyTask(uid, task);
          }}
          onUpdateTask={(id, patch) => updateDailyTask(uid, id, patch)}
          onDeleteTask={(id) => deleteDailyTask(uid, id)}
        />
      )}

      {activeTab === "money" && (
        <MoneyExecutionHub
          tasks={moneyTasks}
          isMobile={isMobile}
          onCreateTask={async (task) => {
            await createMoneyTask(uid, task);
          }}
          onUpdateTask={(id, patch) => updateMoneyTask(uid, id, patch)}
          onDeleteTask={async (id) => {
            const target = moneyTasks.find((t) => t.id === id);
            if (target?.lockedFromCurriculum) return;
            await deleteMoneyTask(uid, id);
          }}
          onOpenModuleFromTask={handleOpenModuleFromTask}
        />
      )}

      {activeTab === "learn" && (
        <LearningStudio
          progressMap={learningProgress}
          isMobile={isMobile}
          localVerifierUrl={LOCAL_VERIFIER_URL}
          localVerifierOnline={localVerifierOnline}
          focusedModuleId={focusedModuleId}
          onUpsertProgress={(modId, patch) => upsertLearningProgress(uid, modId, patch)}
          onCreateTimestampNote={handleCreateTimestampNote}
        />
      )}

      {activeTab === "physical" && (
        <PhysicalTracker
          profile={physicalProfile}
          logs={physicalLogs}
          onSaveProfile={(patch) => upsertPhysicalProfile(uid, patch)}
          onSaveDayLog={(log) => upsertPhysicalDayLog(uid, log)}
        />
      )}

      {activeTab === "notes" && (
        <NotesWorkspace
          notes={notes}
          isMobile={isMobile}
          onCreateNote={(note) => createQuickNote(uid, note)}
          onUpdateNote={(id, patch) => updateQuickNote(uid, id, patch)}
          onDeleteNote={(id) => deleteQuickNote(uid, id)}
        />
      )}

      {activeTab === "security" && (
        <SecurityDevicesPanel
          uid={uid}
          ownerEmail={ownerEmail}
          currentDeviceId={deviceId}
          uidLockConfigured={uidLockConfigured}
        />
      )}
    </>
  );

  return (
    <>
      {isMobile ? (
        <MobileShell
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          runningTaskCount={moneyMetrics.runningCount}
          pendingDailyCount={pendingDailyCount}
          onSignOut={signOutOwner}
        >
          {activeView}
        </MobileShell>
      ) : (
        <DesktopShell
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          ownerEmail={ownerEmail}
          runningTaskCount={moneyMetrics.runningCount}
          finishedTaskCount={moneyMetrics.finishedCount}
          pendingDailyCount={pendingDailyCount}
          onQuickCaptureDaily={handleQuickCaptureDaily}
          onSignOut={signOutOwner}
        >
          {activeView}
        </DesktopShell>
      )}

      {/* Global Non-Dismissable Overdue Accountability Gate */}
      <OverdueAccountabilityModal
        overdueTasks={overdueTasks}
        onResolveTask={(taskId, patch) => updateDailyTask(uid, taskId, patch)}
      />
    </>
  );
}
