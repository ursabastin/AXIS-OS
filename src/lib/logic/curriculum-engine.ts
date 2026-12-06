import type { LearningModule, LearningModuleProgress } from "@/types/domain";

/**
 * Computes which modules are unlocked across all 3 stages:
 * - In Stage 1, BOTH the Technical Track (S1-01...) and Narrative & Psychology Track (S1-N1...)
 *   unlock in parallel from Day 1 so you can design your game's story while mastering UE 5.8.
 * - Within each track inside Stage 1, modules unlock sequentially once the prior module is VERIFIED.
 * - Stage 2 unlocks once all Stage 1 Technical modules are verified.
 * - Stage 3 unlocks once all Stage 2 modules are verified.
 */
export function computeUnlockedModuleIds(
  modules: LearningModule[],
  progressMap: Record<string, LearningModuleProgress>
): Set<string> {
  const unlocked = new Set<string>();

  const s1Tech = modules.filter((m) => m.stageId === "S1" && m.track === "technical");
  const s1Narr = modules.filter((m) => m.stageId === "S1" && m.track === "narrative");
  const s2Mods = modules.filter((m) => m.stageId === "S2");
  const s3Mods = modules.filter((m) => m.stageId === "S3");

  const unlockChain = (chain: LearningModule[], firstUnlocked: boolean) => {
    for (let i = 0; i < chain.length; i++) {
      if (i === 0) {
        if (firstUnlocked) unlocked.add(chain[i].id);
      } else if (progressMap[chain[i - 1].id]?.status === "verified") {
        unlocked.add(chain[i].id);
      }
    }
  };

  unlockChain(s1Tech, true);
  unlockChain(s1Narr, true);

  const s1TechComplete =
    s1Tech.length > 0 && s1Tech.every((m) => progressMap[m.id]?.status === "verified");
  unlockChain(s2Mods, s1TechComplete);

  const s2Complete =
    s2Mods.length > 0 && s2Mods.every((m) => progressMap[m.id]?.status === "verified");
  unlockChain(s3Mods, s2Complete);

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
    // Backward compatibility: if only legacy top-level watchPct exists, apply to lesson 0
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
