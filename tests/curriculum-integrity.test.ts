import { describe, expect, it } from "vitest";
import { UE58_LEARNING_MODULES, UE58_LEARNING_STAGES } from "@/data/ue58-curriculum";
import {
  computeUnlockedModuleIds,
  evaluateModuleReadiness,
} from "@/lib/logic/curriculum-engine";
import type { LearningModuleProgress } from "@/types/domain";

describe("UE 5.8.4 v2.0 Master Curriculum Integrity", () => {
  it("defines 3 stages and 30 deep multi-lesson modules across Technical & Narrative tracks", () => {
    expect(UE58_LEARNING_STAGES).toHaveLength(3);
    expect(UE58_LEARNING_MODULES).toHaveLength(30);

    const s1 = UE58_LEARNING_MODULES.filter((m) => m.stageId === "S1");
    const s1Tech = s1.filter((m) => m.track === "technical");
    const s1Narr = s1.filter((m) => m.track === "narrative");
    const s2 = UE58_LEARNING_MODULES.filter((m) => m.stageId === "S2");
    const s3 = UE58_LEARNING_MODULES.filter((m) => m.stageId === "S3");
    const s3Tech = s3.filter((m) => m.track === "technical");
    const s3Narr = s3.filter((m) => m.track === "narrative");

    expect(s1).toHaveLength(17);
    expect(s1Tech).toHaveLength(14);
    expect(s1Narr).toHaveLength(3);
    expect(s2).toHaveLength(6);
    expect(s3).toHaveLength(7);
    expect(s3Tech).toHaveLength(6);
    expect(s3Narr).toHaveLength(1);
  });

  it("ensures every module has unique IDs, per-module unique full-length YouTube lessons, mastery prose, AI protocol, and hardware notes", () => {
    const moduleIds = new Set<string>();
    const ytIdPattern = /^[A-Za-z0-9_-]{11}$/;

    for (const mod of UE58_LEARNING_MODULES) {
      expect(moduleIds.has(mod.id), `Duplicate module ID ${mod.id}`).toBe(false);
      moduleIds.add(mod.id);

      const modLessonIds = new Set<string>();
      expect(mod.lessons.length, `${mod.id} must have at least 1 lesson`).toBeGreaterThanOrEqual(1);
      for (const lesson of mod.lessons) {
        expect(modLessonIds.has(lesson.id), `Duplicate lesson ID ${lesson.id} inside ${mod.id}`).toBe(false);
        modLessonIds.add(lesson.id);

        expect(
          ytIdPattern.test(lesson.youtubeVideoId),
          `${lesson.id} has invalid YouTube video ID: ${lesson.youtubeVideoId}`
        ).toBe(true);
        expect(lesson.endSec, `${lesson.id} must be full-length uncut (endSec === null)`).toBeNull();
        expect(lesson.whyItMatters.trim().length).toBeGreaterThan(15);
      }

      expect(mod.masteryGuide.length, `${mod.id} missing masteryGuide sections`).toBeGreaterThanOrEqual(1);
      for (const sec of mod.masteryGuide) {
        expect(sec.heading.trim().length).toBeGreaterThan(3);
        expect(sec.prose.length).toBeGreaterThanOrEqual(1);
        for (const p of sec.prose) {
          expect(p.trim().length).toBeGreaterThan(40);
        }
      }

      expect(mod.aiProtocol.aiAutomates.trim().length).toBeGreaterThan(20);
      expect(mod.aiProtocol.humanMustOwn.trim().length).toBeGreaterThan(20);
      expect(mod.aiProtocol.auditChecklist.length).toBeGreaterThanOrEqual(2);
      expect(mod.hardwareDeepDive.explanation.trim().length).toBeGreaterThan(20);
      expect(mod.hardwareDeepDive.keyMechanics.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("unlocks strictly sequentially starting ONLY with S1-01 on Day 1 (S1-N1 Interactive Storytelling locked)", () => {
    const day1 = computeUnlockedModuleIds(UE58_LEARNING_MODULES, {});
    expect(day1.has("S1-01")).toBe(true);
    expect(day1.has("S1-02")).toBe(false);
    expect(day1.has("S1-N1")).toBe(false);
    expect(day1.has("S1-N2")).toBe(false);
    expect(day1.has("S2-01")).toBe(false);
    expect(day1.has("S3-01")).toBe(false);

    const makeVerified = (moduleId: string): LearningModuleProgress => ({
      moduleId,
      maxWatchedSec: 3600,
      watchPct: 100,
      guideStudied: true,
      status: "verified",
      startedAt: "2026-12-06T00:00:00.000Z",
      inAppPassed: true,
      localCheckPassed: true,
      updatedAt: "2026-12-06T00:00:00.000Z",
    });

    // Verifying S1-01 unlocks ONLY S1-02 (S1-N1 stays locked until S1-14 is verified)
    const afterFirst = computeUnlockedModuleIds(UE58_LEARNING_MODULES, {
      "S1-01": makeVerified("S1-01"),
    });
    expect(afterFirst.has("S1-02")).toBe(true);
    expect(afterFirst.has("S1-N1")).toBe(false);
    expect(afterFirst.has("S2-01")).toBe(false);

    // Verifying all Stage 1 Technical modules (S1-01..S1-14) unlocks S1-N1 (Interactive Storytelling)
    const s1TechProgress: Record<string, LearningModuleProgress> = {};
    for (const m of UE58_LEARNING_MODULES.filter((x) => x.stageId === "S1" && x.track === "technical")) {
      s1TechProgress[m.id] = makeVerified(m.id);
    }
    const afterS1Tech = computeUnlockedModuleIds(UE58_LEARNING_MODULES, s1TechProgress);
    expect(afterS1Tech.has("S1-N1")).toBe(true);
    expect(afterS1Tech.has("S1-N2")).toBe(false);
    expect(afterS1Tech.has("S2-01")).toBe(false);

    // Verifying all Stage 1 modules (Technical + Narrative) unlocks S2-01
    const allS1Progress: Record<string, LearningModuleProgress> = {};
    for (const m of UE58_LEARNING_MODULES.filter((x) => x.stageId === "S1")) {
      allS1Progress[m.id] = makeVerified(m.id);
    }
    const afterS1All = computeUnlockedModuleIds(UE58_LEARNING_MODULES, allS1Progress);
    expect(afterS1All.has("S2-01")).toBe(true);
    expect(afterS1All.has("S3-01")).toBe(false);

    // Verifying all Stage 1 + Stage 2 modules unlocks S3-01
    const s1AndS2Progress: Record<string, LearningModuleProgress> = { ...allS1Progress };
    for (const m of UE58_LEARNING_MODULES.filter((x) => x.stageId === "S2")) {
      s1AndS2Progress[m.id] = makeVerified(m.id);
    }
    const afterS2 = computeUnlockedModuleIds(UE58_LEARNING_MODULES, s1AndS2Progress);
    expect(afterS2.has("S3-01")).toBe(true);
  });

  it("gates verification until BOTH all module video lessons reach >=95% AND the Mastery Guide is marked studied", () => {
    const mod = UE58_LEARNING_MODULES.find((m) => m.lessons.length >= 2);
    expect(mod).toBeDefined();
    if (!mod) return;

    // 1. Fresh state: locked
    const fresh = evaluateModuleReadiness(mod, undefined);
    expect(fresh.readyForVerification).toBe(false);
    expect(fresh.allVideosCompleted).toBe(false);
    expect(fresh.guideStudied).toBe(false);

    // 2. All videos 100% watched, but Mastery Guide NOT studied yet -> STILL LOCKED
    const allVideosMap: NonNullable<LearningModuleProgress["lessons"]> = {};
    for (const l of mod.lessons) {
      allVideosMap[l.id] = {
        maxWatchedSec: 3600,
        watchPct: 100,
        completed: true,
        updatedAt: "2026-12-06T00:00:00.000Z",
      };
    }

    const videosOnly = evaluateModuleReadiness(mod, {
      moduleId: mod.id,
      maxWatchedSec: 3600,
      watchPct: 100,
      lessons: allVideosMap,
      guideStudied: false,
      status: "watching",
      startedAt: "2026-12-06T00:00:00.000Z",
      inAppPassed: false,
      localCheckPassed: false,
      updatedAt: "2026-12-06T00:00:00.000Z",
    });
    expect(videosOnly.allVideosCompleted).toBe(true);
    expect(videosOnly.guideStudied).toBe(false);
    expect(videosOnly.readyForVerification).toBe(false);

    // 3. Mastery Guide studied, but one video only at 50% -> STILL LOCKED
    const partialVideosMap = { ...allVideosMap };
    const firstId = mod.lessons[0].id;
    partialVideosMap[firstId] = {
      maxWatchedSec: 300,
      watchPct: 50,
      completed: false,
      updatedAt: "2026-12-06T00:00:00.000Z",
    };

    const guideOnly = evaluateModuleReadiness(mod, {
      moduleId: mod.id,
      maxWatchedSec: 300,
      watchPct: 50,
      lessons: partialVideosMap,
      guideStudied: true,
      status: "watching",
      startedAt: "2026-12-06T00:00:00.000Z",
      inAppPassed: false,
      localCheckPassed: false,
      updatedAt: "2026-12-06T00:00:00.000Z",
    });
    expect(guideOnly.allVideosCompleted).toBe(false);
    expect(guideOnly.guideStudied).toBe(true);
    expect(guideOnly.readyForVerification).toBe(false);

    // 4. Both all videos >=95% AND guideStudied === true -> UNLOCKED
    const ready = evaluateModuleReadiness(mod, {
      moduleId: mod.id,
      maxWatchedSec: 3600,
      watchPct: 100,
      lessons: allVideosMap,
      guideStudied: true,
      status: "verifying",
      startedAt: "2026-12-06T00:00:00.000Z",
      inAppPassed: false,
      localCheckPassed: false,
      updatedAt: "2026-12-06T00:00:00.000Z",
    });
    expect(ready.allVideosCompleted).toBe(true);
    expect(ready.guideStudied).toBe(true);
    expect(ready.readyForVerification).toBe(true);
  });
});
