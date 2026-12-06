import type { LearningModule, LearningModuleProgress, MoneyTask } from "@/types/domain";

/**
 * Computes which modules are unlocked across all 3 stages:
 * - Strictly sequential progression starting ONLY with S1-01 unlocked on Day 1.
 * - Story & Narrative modules (S1-N1..S1-N3) remain LOCKED until unlocked sequentially
 *   in the ordered curriculum chain (S1-01 -> ... -> S1-14 -> S1-N1 -> S1-N2 -> S1-N3 -> S2 -> S3).
 */
export function computeUnlockedModuleIds(
  modules: LearningModule[],
  progressMap: Record<string, LearningModuleProgress>
): Set<string> {
  const unlocked = new Set<string>();

  for (let i = 0; i < modules.length; i++) {
    if (i === 0) {
      unlocked.add(modules[i].id);
    } else if (progressMap[modules[i - 1].id]?.status === "verified") {
      unlocked.add(modules[i].id);
    }
  }

  return unlocked;
}

export interface ModuleReadiness {
  completedVideoLessons: number;
  totalVideoLessons: number;
  overallWatchPct: number;
  allVideosCompleted: boolean;
  guideStudied: boolean;
  readyForVerification: boolean;
}

export function evaluateModuleReadiness(
  mod: LearningModule,
  progress: LearningModuleProgress | undefined
): ModuleReadiness {
  const totalVideoLessons = mod.lessons.length;
  if (totalVideoLessons === 0) {
    const guideStudied = Boolean(progress?.guideStudied);
    return {
      completedVideoLessons: 0,
      totalVideoLessons: 0,
      overallWatchPct: 100,
      allVideosCompleted: true,
      guideStudied,
      readyForVerification: guideStudied || progress?.status === "verified",
    };
  }

  let pctSum = 0;
  let completedVideoLessons = 0;

  for (let i = 0; i < mod.lessons.length; i++) {
    const lesson = mod.lessons[i];
    const rec = progress?.lessons?.[lesson.id];
    const pct =
      rec?.watchPct ?? (i === 0 && !progress?.lessons ? (progress?.watchPct ?? 0) : 0);
    const done = rec?.completed ?? pct >= 95;
    pctSum += Math.min(100, Math.max(0, pct));
    if (done) completedVideoLessons += 1;
  }

  const overallWatchPct = Math.round(pctSum / totalVideoLessons);
  const allVideosCompleted = completedVideoLessons === totalVideoLessons;
  const guideStudied = Boolean(progress?.guideStudied);
  const readyForVerification =
    progress?.status === "verified" || (allVideosCompleted && guideStudied);

  return {
    completedVideoLessons,
    totalVideoLessons,
    overallWatchPct,
    allVideosCompleted,
    guideStudied,
    readyForVerification,
  };
}

export function getCourseAssignmentTaskId(moduleId: string): string {
  return `ue_assignment_${moduleId}`;
}

/**
 * Builds the locked, non-deletable Task Hub assignment automatically created in
 * "Planned Tasks" the moment a module's videos (>=95% each) and Mastery Guide are completed.
 */
export function buildCourseAssignmentTask(
  mod: LearningModule,
  nowIso = new Date().toISOString()
): MoneyTask {
  const stageNum = mod.stageId.slice(1);
  const checklist = [
    {
      id: `ue_step_${mod.id}_build`,
      label: `Build hands-on deliverable: ${mod.verificationTaskTitle}`,
      done: false,
    },
    ...(mod.localCheckSpec.requiresUe58
      ? [
          {
            id: `ue_step_${mod.id}_local`,
            label: `Verify UE 5.8 project on Windows PC (${mod.localCheckSpec.description})`,
            done: false,
          },
        ]
      : []),
    {
      id: `ue_step_${mod.id}_submit`,
      label: "Submit screenshot & concept verification inside UE 5.8 Studio",
      done: false,
    },
  ];

  return {
    id: getCourseAssignmentTaskId(mod.id),
    streamId: "brain-os-social",
    title: `${mod.id}: ${mod.verificationTaskTitle}`,
    description: [
      `Stage ${stageNum} • ${mod.id} (${mod.chapterLabel}) — ${mod.title}`,
      `Section: ${mod.pillar}`,
      "",
      `Task: ${mod.verificationTaskInstructions}`,
      `Acceptance Check: ${mod.localCheckSpec.description}`,
    ].join("\n"),
    projectLabel: `Stage ${stageNum} • ${mod.id}`,
    priority: "high",
    targetOutcome: `Verify ${mod.id} in UE 5.8 Studio to unlock the next module.`,
    checklist,
    microFirstStep: `Open Unreal Engine 5.8.4 and start "${mod.verificationTaskTitle}".`,
    stage: "idea", // Starts inside Task Hub -> Planned Tasks
    actionType: "builder",
    ignitionMinutesCompleted: 0,
    lockedFromCurriculum: true,
    sourceModuleId: mod.id,
    sourceStageId: mod.stageId,
    sourceModuleSection: `${mod.chapterLabel} • ${mod.pillar}`,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}
