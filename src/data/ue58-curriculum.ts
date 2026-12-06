import type { LearningLevel, LearningModule } from "@/types/domain";

export const UE58_LEARNING_LEVELS: LearningLevel[] = [
  {
    id: "L0",
    order: 0,
    title: "Level 0 — UE 5.8.4 Engine & Workspace Setup",
    subtitle: "Editor mastery, viewport fluency, Fab assets, project layout & version control.",
    disciplineTags: ["Unreal Engine 5.8.4", "Viewport", "Project Structure"],
  },
  {
    id: "L1",
    order: 1,
    title: "Level 1 — Core Gameplay Engineering",
    subtitle: "Blueprints fundamentals, Enhanced Input, character movement, interfaces & UE C++ intro.",
    disciplineTags: ["Blueprints", "Enhanced Input", "Gameplay C++"],
  },
  {
    id: "L2",
    order: 2,
    title: "Level 2 — Level Design & Environment Art",
    subtitle: "Greyboxing, Lumen lighting, Nanite meshes, master materials & atmospheric worldbuilding.",
    disciplineTags: ["Level Design", "Lumen", "Materials", "Environment"],
  },
  {
    id: "L3",
    order: 3,
    title: "Level 3 — 3D Assets, Animation & Niagara VFX",
    subtitle: "Blender to UE 5.8 pipeline, Control Rig, Animation Blueprints & particle effects.",
    disciplineTags: ["3D Pipeline", "Animation", "Niagara VFX"],
  },
  {
    id: "L4",
    order: 4,
    title: "Level 4 — Audio, Music, UI & Game Feel",
    subtitle: "MetaSounds, spatial SFX, adaptive music, UMG HUD/menus, hitstop & camera shake.",
    disciplineTags: ["MetaSounds", "Music", "UMG UI", "Game Feel"],
  },
  {
    id: "L5",
    order: 5,
    title: "Level 5 — Systems, AI, Profiling & Packaging",
    subtitle: "Save/Load, StateTree AI, GPU/CPU profiling, optimization & packaging a Windows .exe.",
    disciplineTags: ["SaveGame", "AI Systems", "Profiling", "Windows Build"],
  },
  {
    id: "L6",
    order: 6,
    title: "Level 6 — Shipping, Marketing & Indie Business",
    subtitle: "Vertical slice scoping, Steamworks/itch.io, store capsules, trailers, pricing & launch.",
    disciplineTags: ["Shipping", "Steam/itch.io", "Marketing", "Game Business"],
  },
];

/**
 * Curated Level 0 - Level 6 Solo Game-Dev Curriculum tailored for UE 5.8.4.
 * Demonstrates Massive Single-Video Chapter Slicing (e.g., L0-M1 & L0-M2 slice one mega course
 * sequentially via startSec / endSec) and every module allows pasting a custom YouTube URL inline.
 */
export const UE58_LEARNING_MODULES: LearningModule[] = [
  {
    id: "L0-M1",
    levelId: "L0",
    order: 1,
    title: "UE 5.8 Editor Interface, Viewport & Project Setup (Chapter 1)",
    pillar: "Engine Foundations",
    summary:
      "Navigate the UE 5.8 viewport fluidly, understand Content Drawer, Outliner, Details, and create a clean Third-Person project.",
    youtubeVideoId: "e83pKSlfGR0",
    courseTitle: "Unreal Engine 5 Complete Beginner Masterclass (Chapter 1 of 2)",
    startSec: 0,
    endSec: 1200,
    verificationTaskTitle: "Create Your First UE 5.8.4 Project & Starter Map",
    verificationTaskInstructions:
      "Open Unreal Engine 5.8.4, create a new project inside your Unreal Projects folder, save a custom map inside Content/Maps/, and take a screenshot showing your Outliner + Viewport.",
    verificationRubric:
      "Screenshot must show Unreal Engine 5.8 editor viewport with a custom saved level and visible World Outliner. Student must explain viewport navigation controls and why clean folder conventions matter.",
    conceptQuestions: [
      "What are the 3 core panels you use constantly in the UE 5.8 Editor and what does each control?",
      "Why should you organize assets into Content/Maps, Content/Blueprints, and Content/Materials from Day 1?",
      "What is the difference between an Actor in the Outliner and an Asset in the Content Drawer?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/*.umap"],
      description: "Verifies UE 5.8.4 installation, .uproject targeting 5.8, and a saved .umap file.",
    },
  },
  {
    id: "L0-M2",
    levelId: "L0",
    order: 2,
    title: "Lighting Basics, Fab Assets & Scene Assembly (Chapter 2)",
    pillar: "Engine Foundations",
    summary:
      "Continue the masterclass seamlessly (sliced at 20:00-40:00): set up Directional Light, Sky Atmosphere, and import starter meshes.",
    youtubeVideoId: "e83pKSlfGR0",
    courseTitle: "Unreal Engine 5 Complete Beginner Masterclass (Chapter 2 of 2)",
    startSec: 1200,
    endSec: 2400,
    verificationTaskTitle: "Assemble a Lit Mini-Scene in UE 5.8",
    verificationTaskInstructions:
      "Add SkyAtmosphere, DirectionalLight, and at least 5 arranged meshes forming a small playable room or courtyard. Save the map and capture a Lit viewport screenshot.",
    verificationRubric:
      "Lit viewport screenshot showing intentional lighting direction, shadows, and spatial composition. Answers demonstrate understanding of Lumen global illumination and actor transforms.",
    conceptQuestions: [
      "How does Directional Light interact with Sky Atmosphere to change time of day?",
      "What is Lumen responsible for in Unreal Engine 5.8?",
      "Why should you snap modular architecture pieces to a grid (e.g., 10 or 50 units)?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/*.umap"],
      description: "Verifies updated .umap saved inside your UE 5.8 project after starting Chapter 2.",
    },
  },
  {
    id: "L1-M1",
    levelId: "L1",
    order: 3,
    title: "Blueprints Architecture, Variables & Enhanced Input",
    pillar: "Gameplay Engineering",
    summary:
      "Build responsive player controls using Enhanced Input Actions, Mapping Contexts, Blueprint variables, and clean event graphs.",
    youtubeVideoId: "e83pKSlfGR0",
    courseTitle: "UE 5.8 Blueprints & Gameplay Foundations",
    startSec: 2400,
    endSec: 3900,
    verificationTaskTitle: "Build an Interactive Door or Collectible Blueprint",
    verificationTaskInstructions:
      "Create a Blueprint Actor (e.g., BP_InteractableDoor or BP_Pickup) with a Collision Box and an Enhanced Input or Overlap trigger that visibly changes state when the player approaches.",
    verificationRubric:
      "Screenshot of Blueprint Event Graph + in-game trigger result. Student understands Blueprint Interfaces vs Casting and Enhanced Input Mapping Contexts.",
    conceptQuestions: [
      "Why is Enhanced Input preferred over legacy Action/Axis bindings in UE 5.8?",
      "When should you use a Blueprint Interface instead of hard Casting between Actors?",
      "What is the difference between Event BeginPlay and Event Tick, and why avoid heavy logic on Tick?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/BP_*.uasset"],
      description: "Verifies a custom BP_*.uasset created/modified inside your UE 5.8 project.",
    },
  },
  {
    id: "L2-M1",
    levelId: "L2",
    order: 4,
    title: "Greyboxing, Master Materials & Environmental Storytelling",
    pillar: "Level Design & Environment",
    summary:
      "Design playable flow via blockout before detailing, then construct a reusable Master Material + Material Instances for fast iteration.",
    youtubeVideoId: "e83pKSlfGR0",
    courseTitle: "UE 5.8 Level Design & Master Materials",
    startSec: 3900,
    endSec: 5400,
    verificationTaskTitle: "Greybox a 60-Second Playable Loop + Master Material",
    verificationTaskInstructions:
      "Greybox a small level with clear landmarks (start -> obstacle -> goal) and create 1 Master Material (`M_Master*`) plus 2 Material Instances (`MI_*`).",
    verificationRubric:
      "Screenshot of greybox playable layout + Material graph showing exposed parameters (BaseColor/Roughness). Answers explain why greyboxing precedes art polish.",
    conceptQuestions: [
      "Why must a solo developer validate gameplay metrics during greyboxing before making final 3D art?",
      "Why are Material Instances dramatically better for workflow and performance than duplicating full Materials?",
      "How do lighting contrast and sightlines guide a player without UI arrows?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/M_*.uasset", "Content/**/*.umap"],
      description: "Verifies a Master Material (M_*.uasset) and playable level (.umap) in UE 5.8.",
    },
  },
  {
    id: "L3-M1",
    levelId: "L3",
    order: 5,
    title: "3D Asset Pipeline (Blender -> UE 5.8), Animation & Niagara VFX",
    pillar: "3D Art, Animation & VFX",
    summary:
      "Export clean scale/pivot meshes from Blender to UE 5.8, understand Animation Blueprints/Control Rig, and craft a Niagara particle effect.",
    youtubeVideoId: "e83pKSlfGR0",
    courseTitle: "Solo Dev 3D Pipeline & Niagara VFX",
    startSec: 5400,
    endSec: 6900,
    verificationTaskTitle: "Import a Custom Mesh & Create 1 Niagara VFX System",
    verificationTaskInstructions:
      "Import at least one custom mesh (FBX/glTF) with proper scale/collision and build 1 Niagara System (`NS_*`) such as sparks, dust motes, or fire placed in your level.",
    verificationRubric:
      "Screenshot showing custom imported mesh + live Niagara particle effect in viewport. Answers cover pivot/scale conventions and Niagara Emitter vs System.",
    conceptQuestions: [
      "What coordinate scale & forward-axis issues happen when exporting from Blender to Unreal Engine, and how do you fix them?",
      "What is the difference between a Niagara Emitter and a Niagara System?",
      "How does an Animation Blueprint State Machine transition between Idle, Run, and Jump?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/NS_*.uasset"],
      description: "Verifies a Niagara System (NS_*.uasset) created inside your UE 5.8 project.",
    },
  },
  {
    id: "L4-M1",
    levelId: "L4",
    order: 6,
    title: "MetaSounds, Adaptive Music, UMG HUD & Game Feel ('Juice')",
    pillar: "Audio, UI & Game Feel",
    summary:
      "Make your game feel alive: procedural audio with MetaSounds, spatial attenuation, clean UMG HUD widgets, hitstop, and subtle camera feedback.",
    youtubeVideoId: "e83pKSlfGR0",
    courseTitle: "UE 5.8 Audio, UMG UI & Game Feel",
    startSec: 6900,
    endSec: 8400,
    verificationTaskTitle: "Create a Working UMG HUD Widget & Sound Trigger",
    verificationTaskInstructions:
      "Build a UMG Widget Blueprint (`WBP_*`) displayed on screen (e.g., objective/health/score) and wire a MetaSound or Sound Cue to play on player interaction.",
    verificationRubric:
      "Screenshot of UMG Designer + in-game HUD visible in Play-In-Editor. Answers explain audio attenuation, UI anchoring for aspect ratios, and game-feel feedback.",
    conceptQuestions: [
      "Why do UMG anchors matter when players run your game on 16:9 vs ultrawide screens?",
      "What makes MetaSounds more powerful for indie games than static .wav playback alone?",
      "Name 3 micro-feedback techniques ('juice') that immediately improve combat or interaction feel.",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/WBP_*.uasset"],
      description: "Verifies a UMG Widget Blueprint (WBP_*.uasset) in your UE 5.8 project.",
    },
  },
  {
    id: "L5-M1",
    levelId: "L5",
    order: 7,
    title: "SaveGame, AI StateTree, Profiling & Packaging Windows Build",
    pillar: "Systems & Packaging",
    summary:
      "Turn a prototype into a real shippable executable: persist player state with SaveGame, profile frame time (`stat unit`), and package a standalone Windows `.exe`.",
    youtubeVideoId: "e83pKSlfGR0",
    courseTitle: "UE 5.8 Optimization & Windows Packaging",
    startSec: 8400,
    endSec: 9900,
    verificationTaskTitle: "Package a Standalone Playable Windows .exe Build",
    verificationTaskInstructions:
      "Run `stat fps` and `stat unit` in PIE, fix any major bottleneck, and package a working Windows Development/Shipping build containing your playable `.exe`.",
    verificationRubric:
      "Screenshot of packaged game running outside the editor + `stat unit` readout. Answers show grasp of Game/Draw/GPU frame time bottlenecks.",
    conceptQuestions: [
      "In `stat unit`, what does it mean if GPU time is 22ms while Game thread is 4ms?",
      "How does Unreal's SaveGame object persist progress between play sessions?",
      "Why must you test a packaged build early instead of waiting until launch week?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiresPackagedExe: true,
      description: "Verifies a packaged Windows .exe build inside your UE 5.8 project folder.",
    },
  },
  {
    id: "L6-M1",
    levelId: "L6",
    order: 8,
    title: "Shipping, Steamworks/itch.io, Capsules, Trailers & Indie Business",
    pillar: "Shipping & Business",
    summary:
      "Master the business half of solo game dev: ruthless vertical-slice scoping, Steam wishlist math, store page conversion, playtesting, pricing, and launch logistics.",
    youtubeVideoId: "e83pKSlfGR0",
    courseTitle: "Solo Indie Game Shipping & Business Playbook",
    startSec: 9900,
    endSec: 11100,
    verificationTaskTitle: "Publish a Vertical Slice Store Plan & Launch Checklist",
    verificationTaskInstructions:
      "Draft your 1-page Vertical Slice scope, target genre hook, 30-second trailer shot list, and itch.io / Steamworks store-page checklist (no local UE asset required — evaluated via In-App Business Rubric).",
    verificationRubric:
      "Clear, realistic solo scope (finishable in <= 3 months), concrete hook/differentiator, defined target audience, and actionable wishlist/playtest plan.",
    conceptQuestions: [
      "Why do most solo developers never ship, and how does a 'Vertical Slice' prevent scope creep?",
      "What are the 3 highest-leverage assets on a Steam or itch.io store page for click-through & wishlists?",
      "Why should you gather playtest feedback from strangers before polishing the final 30% of your game?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Business & Launch milestone — verified via In-App AI Rubric (works on Desktop & Mobile).",
    },
  },
];
