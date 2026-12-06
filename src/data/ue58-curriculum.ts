import type { LearningModule, LearningStage } from "@/types/domain";
import { STAGE1_FOUNDATIONS_MODULES } from "@/data/curriculum/stage1-foundations";
import { STAGE1_NARRATIVE_MODULES } from "@/data/curriculum/stage1-narrative";
import { STAGE1_PRODUCTION_MODULES } from "@/data/curriculum/stage1-production";
import { STAGE2_ENGINE_SOURCE_MODULES } from "@/data/curriculum/stage2-engine-source";
import { STAGE3_STUDIO_SCALE_MODULES } from "@/data/curriculum/stage3-studio-scale";

export const UE58_LEARNING_STAGES: LearningStage[] = [
  {
    id: "S1",
    order: 1,
    badge: "Stage 1",
    title: "Complete Game Creator — UE 5.8, Hardware, Story & AI Leverage",
    subtitle:
      "17 deep multi-lesson modules spanning parallel Technical (UE 5.8 basics -> Blueprints -> C++ -> Environments/3D/Anim/ML -> VFX -> MetaSounds/Audio DSP -> Packaging/Business) AND Story/Psychology/Genre Craft tracks.",
    outcome: "Ship an emotionally unforgettable, hardware-clean Windows game on Steam / itch.io.",
  },
  {
    id: "S2",
    order: 2,
    badge: "Stage 2",
    title: "Engine & Silicon Architect — UE 5.8 C++ Source, RDG & Custom MCP",
    subtitle:
      "6 deep multi-lesson modules: compiling UE 5.8 from GitHub source, UObject/GC/FMallocBinned2 internals, multi-core TaskGraph, custom Slate & MCP AI tools, RHI/RDG/HLSL shaders, and Chaos/fork maintenance.",
    outcome: "Customize Unreal Engine's C++ source, rendering pipeline, and AI tool hooks.",
  },
  {
    id: "S3",
    order: 3,
    badge: "Stage 3",
    title: "Principal Technical Director — Multiplayer, GAS, PCG & Studio Scale",
    subtitle:
      "7 deep multi-lesson modules: server-authoritative UDP netcode, Gameplay Ability System (GAS), PCG open worlds & World Partition, systemic narrative + guardrailed AI NPCs, cross-platform hardware scaling, EOS & CI/CD.",
    outcome: "Direct studio-grade multiplayer worlds and AI-augmented pipelines at Principal level.",
  },
];

export const UE58_LEARNING_MODULES: LearningModule[] = [
  ...STAGE1_FOUNDATIONS_MODULES,
  ...STAGE1_PRODUCTION_MODULES,
  ...STAGE1_NARRATIVE_MODULES,
  ...STAGE2_ENGINE_SOURCE_MODULES,
  ...STAGE3_STUDIO_SCALE_MODULES,
];
