import type { LearningModule, LearningStage } from "@/types/domain";

export const UE58_LEARNING_STAGES: LearningStage[] = [
  {
    id: "S1",
    order: 1,
    badge: "Stage 1",
    title: "Master Unreal Engine 5.8 & Ship Your First Game",
    subtitle:
      "Complete ground-up solo game developer path: multi-chapter basics, Blueprints, C++, environments, 3D, animation, Niagara VFX, MetaSounds/music, UI, AI, packaging & Steam/itch.io launch.",
    outcome: "Ship a polished, packaged Windows game on Steam / itch.io.",
  },
  {
    id: "S2",
    order: 2,
    badge: "Stage 2",
    title: "Engine Source Code Mastery & Custom UE 5.8 Engineering",
    subtitle:
      "Compile Unreal Engine 5.8 from GitHub C++ source, master UObject/GC/multithreading internals, author Slate Editor tools, write custom RDG/RHI HLSL shaders, and maintain your own engine fork.",
    outcome: "Customize and ship games on your own modified Unreal Engine source build.",
  },
  {
    id: "S3",
    order: 3,
    badge: "Stage 3",
    title: "Studio-Grade Architecture, Multiplayer & Technical Direction",
    subtitle:
      "Server-authoritative netcode & replication, Gameplay Ability System (GAS), PCG open worlds & World Partition, cross-platform hardware scaling, EOS/Steam online services & production pipelines.",
    outcome: "Architect scalable commercial & multiplayer games at Principal Engineer level.",
  },
];

/**
 * 26 distinct, real YouTube courses across all 3 Mastery Stages.
 * Every module uses `endSec: null` so YouTubeStrictPlayer plays the FULL real video length
 * fetched dynamically from `player.getDuration()` — zero artificial 20m/40m cutoffs.
 * Each module embeds a Contextual Hardware Deep-Dive explaining the real silicon/memory mechanics
 * at the exact moment the topic requires it.
 */
export const UE58_LEARNING_MODULES: LearningModule[] = [
  // =========================================================================
  // STAGE 1: MASTER UNREAL ENGINE 5.8 & SHIP YOUR FIRST GAME (14 MODULES)
  // =========================================================================
  {
    id: "S1-01",
    stageId: "S1",
    order: 1,
    chapterLabel: "Basics Ch. 1",
    title: "UE 5.8 Editor Interface, Viewport Fluency & Core Workflow",
    pillar: "Foundations (Chapter 1 of 3)",
    creator: "Unreal Engine 5.8 Getting Started (2026)",
    summary:
      "Master the Unreal Engine 5.8 interface from zero: viewport camera navigation, World vs. Local transform gizmos, Outliner hierarchy, Details panel, and Content Drawer.",
    youtubeVideoId: "57yLCKqC9m8",
    courseTitle: "Unreal Engine 5.8 Beginner Tutorial | Getting Started (2026)",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "CPU -> GPU Frame Pipeline",
      title: "How Your PC Renders a Live UE 5.8 Viewport Frame",
      explanation:
        "Every time you orbit the UE 5.8 viewport, your CPU runs the Game Thread (camera/actor transforms), hands scene state to the Render Thread (draw commands), and feeds the GPU to rasterize pixels onto your display buffer.",
      keyMechanics: [
        "Game Thread (CPU): Updates transforms, input, and gameplay state.",
        "Render Thread + RHI (CPU): Translates scene objects into DirectX 12 / Vulkan GPU command lists.",
        "GPU Frame Buffer: Computes shaders, lighting, and outputs the final pixel image 60+ times/sec.",
      ],
      bottleneckRule:
        "If the viewport feels sluggish even in an empty map, check whether Unreal is compiling shaders on CPU cores or running on integrated graphics instead of your dedicated GPU.",
    },
    verificationTaskTitle: "Create Your UE 5.8.4 Starter Project & Organized Folder Tree",
    verificationTaskInstructions:
      "Create a fresh UE 5.8.4 project inside your Unreal Projects directory, set up Content/Maps, Content/Blueprints, and Content/Materials, save a custom StarterLevel.umap, and upload a viewport screenshot.",
    verificationRubric:
      "Screenshot shows Unreal Engine 5.8 editor with clean Content folder hierarchy, World Outliner, and saved .umap level. Answers demonstrate viewport navigation and CPU/GPU frame pipeline understanding.",
    conceptQuestions: [
      "What roles do the Outliner, Details panel, and Content Drawer play in UE 5.8?",
      "Explain the 3 stages a frame travels through from CPU Game Thread to GPU pixels.",
      "Why do World Space and Local Space transforms behave differently when rotating a tilted mesh?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/*.umap"],
      description: "Verifies UE 5.8.4 installed, .uproject targets 5.8, and a saved .umap exists.",
    },
  },
  {
    id: "S1-02",
    stageId: "S1",
    order: 2,
    chapterLabel: "Basics Ch. 2",
    title: "Project Architecture, Version Control (Git LFS) & Safe Asset Ops",
    pillar: "Foundations (Chapter 2 of 3)",
    creator: "Git & GitHub in Unreal Engine 5",
    summary:
      "Learn how Unreal serializes binary `.uasset` files, why Redirectors exist when moving assets, and how to connect Git + Git LFS cleanly so you never lose weeks of work.",
    youtubeVideoId: "Vnjo9KEU2A4",
    courseTitle: "Easy Version Control with Git and GitHub in Unreal Engine 5",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "NVMe Storage & Binary Serialization",
      title: "Why `.uasset` Files Are Binaries & How SSD I/O Shapes Load Times",
      explanation:
        "Unlike web source code, Unreal stores meshes, textures, and Blueprints as serialized binary packages (`.uasset`/`.umap`). Opening a level triggers thousands of small random SSD reads and writes into Derived Data Cache (DDC).",
      keyMechanics: [
        "Binary `.uasset` cannot be line-merged by Git — Git LFS stores binary pointers cleanly.",
        "Derived Data Cache (DDC) caches platform-ready shaders/textures on SSD so Unreal doesn't re-cook them every launch.",
        "Always exclude Intermediate/, Saved/, and DerivedDataCache/ from Git.",
      ],
      bottleneckRule:
        "Keeping your Unreal project and DDC on an NVMe SSD (not an HDD or OneDrive-synced folder) cuts editor startup and packaging times dramatically.",
    },
    verificationTaskTitle: "Initialize Clean Unreal `.gitignore` & Verified Project Layout",
    verificationTaskInstructions:
      "Set up proper Unreal `.gitignore` rules inside your UE 5.8 project (ignoring Intermediate/, Saved/, DerivedDataCache/) and verify clean asset naming (`BP_`, `M_`, `SM_`, `T_`).",
    verificationRubric:
      "Student demonstrates clean Unreal version control hygiene, understands why DDC/Intermediate are ignored, and explains Redirectors + SSD I/O impact.",
    conceptQuestions: [
      "Why must Intermediate/, Saved/, and DerivedDataCache/ never be committed to Git?",
      "What is a Redirector in Unreal Engine and what breaks if you rename assets in Windows Explorer instead of the Content Drawer?",
      "Why does Git LFS matter for `.uasset` and `.umap` files?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/*.umap"],
      description: "Verifies UE 5.8 project structure remains valid with saved level map.",
    },
  },
  {
    id: "S1-03",
    stageId: "S1",
    order: 3,
    chapterLabel: "Basics Ch. 3",
    title: "Ground-Up World Assembly, Actors, Components & GameFramework",
    pillar: "Foundations (Chapter 3 of 3)",
    creator: "Unreal Sensei — UE5.8 Starter Course (Full)",
    summary:
      "Watch the complete ground-up UE 5.8 starter masterclass: understand Actors, Scene/Actor Components, GameMode, Pawn, PlayerController, Landscapes, Foliage, and building a real playable scene.",
    youtubeVideoId: "e83pKSlfGR0",
    courseTitle: "Unreal Engine 5 Beginner Tutorial 2026 - UE5 Starter Course",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "System RAM & Object Graph",
      title: "How Actors, Components & World Levels Occupy RAM",
      explanation:
        "Every Actor placed in a level allocates heap memory for its transform, components, and tick registration. Thousands of individual ticking Actors create CPU cache-thrashing across RAM.",
      keyMechanics: [
        "Actor vs. Component: Components add modular capabilities (Mesh, Collision, Audio) without deep inheritance.",
        "Instanced Static Meshes / Foliage batch thousands of trees into a single GPU draw call.",
        "Disable `Start with Tick Enabled` on static/event-driven Actors to save CPU cycles.",
      ],
      bottleneckRule:
        "Use Instanced Meshes for repeated props/foliage and event-driven triggers instead of `Event Tick` polling.",
    },
    verificationTaskTitle: "Build & Play-Test a Complete Starter Environment in UE 5.8",
    verificationTaskInstructions:
      "Build a playable starter world in UE 5.8 using Landscape/meshes, proper PlayerStart, and Lighting. Play-In-Editor (PIE) and submit a screenshot of your playable scene.",
    verificationRubric:
      "Playable lit UE 5.8 environment screenshot. Student accurately explains GameMode vs. PlayerController vs. Pawn and why Instanced Meshes save GPU draw calls.",
    conceptQuestions: [
      "What is the exact responsibility split between GameMode, PlayerController, and Pawn/Character?",
      "Why is Instanced Foliage dramatically faster on GPU hardware than placing 5,000 separate StaticMesh Actors?",
      "Why should you disable Tick on Actors that only respond to overlap or interaction events?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/*.umap"],
      description: "Verifies updated playable .umap in your UE 5.8 project.",
    },
  },
  {
    id: "S1-04",
    stageId: "S1",
    order: 4,
    chapterLabel: "Gameplay 1",
    title: "Blueprints Complete Mastery & Event-Driven Gameplay",
    pillar: "Gameplay Programming",
    creator: "Cobra Code — Blueprints in ONE Video",
    summary:
      "Master Unreal's visual scripting system completely: data types, Structs, Enums, Functions vs. Macros, Casting pitfalls, Blueprint Interfaces, Event Dispatchers, Timelines, and Enhanced Input.",
    youtubeVideoId: "dB-pS8PHALY",
    courseTitle: "Learn Blueprints for Unreal Engine 5 in ONE VIDEO",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "CPU — Blueprint VM Bytecode",
      title: "How the Blueprint Virtual Machine Runs on Your CPU",
      explanation:
        "Blueprints compile into Kismet VM bytecode interpreted on the CPU Game Thread. Each individual node carries a small VM dispatch cost compared to native machine code, while hard Casting forces synchronous memory loading of referenced classes.",
      keyMechanics: [
        "Hard `Cast To BP_HeavyEnemy` loads that entire asset + its textures/meshes into RAM immediately.",
        "Blueprint Interfaces decouple classes so memory stays lean and compilation stays fast.",
        "Blueprints are ideal for high-level event logic; tight per-frame loops (10,000 iterations) belong in C++.",
      ],
      bottleneckRule:
        "Avoid hard Casts between heavy Blueprint classes (use Interfaces or C++ base classes) to prevent massive RAM spikes and hitching.",
    },
    verificationTaskTitle: "Build an Interface-Driven Interactive System (`BP_*`)",
    verificationTaskInstructions:
      "Create a Blueprint Interface (`BPI_Interact`) and at least 2 distinct Blueprint Actors (e.g., `BP_Door`, `BP_Pickup`) triggered by Enhanced Input with zero hard casting.",
    verificationRubric:
      "Screenshot of Blueprint Event Graph + Interface implementation + PIE test. Student explains why Interfaces beat hard casting for memory and architecture.",
    conceptQuestions: [
      "What hidden RAM problem happens when Blueprint A hard-casts to heavy Blueprint B?",
      "When should you use an Event Dispatcher versus a Blueprint Interface?",
      "Why is Blueprint VM overhead negligible on button presses but dangerous inside a 5,000-iteration Tick loop?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/BP_*.uasset"],
      description: "Verifies custom BP_*.uasset created/modified in your UE 5.8 project.",
    },
  },
  {
    id: "S1-05",
    stageId: "S1",
    order: 5,
    chapterLabel: "Gameplay 2",
    title: "Unreal C++ Fundamentals & Blueprint-C++ Hybrid Architecture",
    pillar: "Gameplay C++",
    creator: "From Blueprints to C++ in Unreal Engine",
    summary:
      "Bridge from Blueprints to native Unreal C++: Visual Studio setup, `UCLASS`, `UPROPERTY`, `UFUNCTION`, `BlueprintImplementableEvent`, `TObjectPtr`, and putting core math/systems in C++ while exposing tuning knobs to Blueprints.",
    youtubeVideoId: "4AdGIPV1Yw4",
    courseTitle: "From Blueprints to C++ in Unreal Engine (Beginner Tutorial)",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "CPU — Stack, Heap & L1/L2 Cache",
      title: "Why Native C++ & Contiguous Memory (`TArray`) Run 10–50× Faster",
      explanation:
        "C++ compiles directly to native x86-64 CPU machine instructions with zero VM layer. Storing structs contiguously in `TArray<FMyData>` lets the CPU hardware prefetcher load sequential 64-byte cache lines into L1 cache (~1ns) instead of stalling on main RAM (~100ns).",
      keyMechanics: [
        "Stack allocation (value types like `FVector`) is instant; Heap allocation (`NewObject`) costs allocator + GC overhead.",
        "CPU L1 cache fetch takes ~1 nanosecond; a main RAM cache miss costs ~100 nanoseconds.",
        "Always mark `UObject*` / `TObjectPtr<T>` member variables with `UPROPERTY()` so the Garbage Collector tracks them.",
      ],
      bottleneckRule:
        "Write heavy per-tick math, spatial queries, and core data structures in C++; keep visual timing, SFX hooks, and designer tweaks in child Blueprints.",
    },
    verificationTaskTitle: "Create Your First C++ Actor Base Class Exposed to Blueprints",
    verificationTaskInstructions:
      "Add a C++ Actor class in UE 5.8 with `UPROPERTY(EditAnywhere, BlueprintReadWrite)` variables and a `UFUNCTION(BlueprintCallable)` method, compile cleanly, and derive a child `BP_*` from it.",
    verificationRubric:
      "Screenshot of C++ header/cpp + derived Blueprint showing exposed properties. Student explains UPROPERTY GC safety and CPU cache locality.",
    conceptQuestions: [
      "What happens at runtime if you store a `UObject*` pointer in a C++ class WITHOUT `UPROPERTY()`?",
      "Why is iterating a contiguous `TArray<FStruct>` dramatically faster on real CPU hardware than chasing random heap pointers?",
      "What is the ideal division of labor between C++ base classes and child Blueprints in a solo project?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Source/**/*.h", "Source/**/*.cpp"],
      description: "Verifies C++ Source/*.h and *.cpp files created inside your UE 5.8 project.",
    },
  },
  {
    id: "S1-06",
    stageId: "S1",
    order: 6,
    chapterLabel: "Worlds 1",
    title: "Level Design, Greyboxing, Sightlines & Spatial Pacing",
    pillar: "Level Design",
    creator: "UE5 Level Design for Beginners",
    summary:
      "Design levels players love to explore before touching final art: player jump/cover metrics, modular greyboxing, leading lines, landmarks, combat arenas, and pacing rhythm.",
    youtubeVideoId: "nhNd7QG1joM",
    courseTitle: "Level Design Tutorial For Beginners — UE5",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "GPU — Frustum & Occlusion Culling",
      title: "How Smart Level Geometry Directly Multiplies Your FPS",
      explanation:
        "Unreal skips rendering meshes outside the camera cone (Frustum Culling) or hidden behind solid walls (Hardware Occlusion Queries / HZB). Good level corners and sightline breaks aren't just artistic — they are your #1 GPU optimizer.",
      keyMechanics: [
        "Frustum Culling removes everything behind or outside the camera view.",
        "Occlusion Culling hides rooms behind solid walls, cutting GPU draw calls & shader execution.",
        "Avoid giant open glass halls showing 100% of the level at once without LODs/HLODs.",
      ],
      bottleneckRule:
        "Use `FreezeRendering` in UE 5.8 console while flying around your greybox to visually verify what the engine is culling behind walls.",
    },
    verificationTaskTitle: "Greybox a 60-Second Playable Gameplay Loop",
    verificationTaskInstructions:
      "Block out a 60-second playable level with clear start landmark, traversal/obstacle challenge, sightline breaks for occlusion, and goal area using UE 5.8 Modeling Tools / modular blocks.",
    verificationRubric:
      "Screenshot of playable greybox layout + top-down overview. Student explains player movement metrics and how sightline breaks aid occlusion culling.",
    conceptQuestions: [
      "Why must gameplay metrics (jump distance, corridor width, cover height) be locked during greyboxing before art polish?",
      "How do architectural corners and sightline breaks reduce GPU workload via Occlusion Culling?",
      "How can you visually inspect what Unreal Engine is culling from a camera angle?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/*.umap"],
      description: "Verifies updated greybox level .umap saved in your UE 5.8 project.",
    },
  },
  {
    id: "S1-07",
    stageId: "S1",
    order: 7,
    chapterLabel: "Visuals 1",
    title: "Master Materials, PBR Shaders & Lumen Dynamic Lighting",
    pillar: "Materials & Lighting",
    creator: "William Faucher — Lighting in UE5 for Beginners",
    summary:
      "Craft believable worlds: physically based rendering (Albedo, Roughness, Metallic, Normal), reusable Master Materials & Material Instances, Exposure, SkyAtmosphere, and Lumen Global Illumination.",
    youtubeVideoId: "fSbBsXbjxPo",
    courseTitle: "Lighting in Unreal Engine 5 for Beginners (William Faucher)",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "GPU — Shaders, G-Buffer & Lumen RT",
      title: "Shader Warps, Texture Bandwidth & Hardware vs. Software Lumen",
      explanation:
        "In Unreal's Deferred Renderer, every visible pixel writes BaseColor, Normal, and Roughness into the G-Buffer, then lighting passes run across GPU warps/wavefronts (32 or 64 pixels in lockstep). Lumen traces bounce rays using either Software Signed Distance Fields (SDFs) or dedicated GPU Hardware RT Cores.",
      keyMechanics: [
        "Material Instances reuse the exact compiled Master Material shader permutation — zero extra shader compile bloat.",
        "Transparent/Masked materials cause pixel overdraw and shader divergence across GPU warps.",
        "Software Lumen traces Mesh Distance Fields (works on GTX/non-RT GPUs); Hardware Lumen uses RTX RT Cores for sharper reflections.",
      ],
      bottleneckRule:
        "Inspect `Shader Complexity` (Alt+8) in the UE 5.8 viewport — keep surfaces green, eliminate white/red overdraw hotspots.",
    },
    verificationTaskTitle: "Build a Parameterized Master Material & Lit Scene",
    verificationTaskInstructions:
      "Create `M_MasterPBR` with exposed BaseColor/Roughness/Tiling parameters, create 2 Material Instances (`MI_*`), light your scene with Lumen + SkyAtmosphere, and upload both Lit and Shader Complexity (Alt+8) screenshots.",
    verificationRubric:
      "Screenshots show clean Material Graph, Lit scene with intentional bounce lighting, and green/healthy Shader Complexity view.",
    conceptQuestions: [
      "Why do Material Instances avoid shader permutation explosion compared to duplicating Master Materials?",
      "What is the hardware difference between Software Lumen (SDFs) and Hardware Ray-Traced Lumen?",
      "What does red/white color mean in Unreal's Shader Complexity (Alt+8) viewport mode?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/M_*.uasset"],
      description: "Verifies Master Material (M_*.uasset) created inside your UE 5.8 project.",
    },
  },
  {
    id: "S1-08",
    stageId: "S1",
    order: 8,
    chapterLabel: "3D Pipeline",
    title: "3D Modeling, UVs & Blender → Unreal Engine 5.8 Pipeline",
    pillar: "3D Art & Nanite",
    creator: "Learn Unreal Engine 5 for Blender Users",
    summary:
      "Master the solo-dev 3D asset workflow from Blender to UE 5.8: centimeter scale & pivot alignment, clean topology, UV unwrapping, texture packing (ORM), collision hulls, and Nanite virtualized geometry.",
    youtubeVideoId: "IQCNJ9Lpx-s",
    courseTitle: "Learn Unreal Engine 5 for Blender Users — Full Guide",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "GPU Geometry Pipeline & VRAM",
      title: "Vertex Buffers, Nanite Meshlets & BC7 Texture VRAM Compression",
      explanation:
        "Traditional meshes push entire triangles through vertex shaders with discrete LOD swaps. Nanite breaks high-poly meshes into 128-triangle GPU meshlet clusters and streams only pixel-sized clusters from disk/VRAM. Meanwhile, textures consume the majority of GPU VRAM — compressed in hardware-native BC7/DXT formats with Mipmaps.",
      keyMechanics: [
        "1 uncompressed 4K RGBA texture = 64 MB VRAM; BC7 compressed with Mipmaps ≈ 21 MB and decodes natively on GPU silicon.",
        "Channel-packing Ambient Occlusion (R), Roughness (G), and Metallic (B) into ONE ORM texture cuts 3 VRAM fetches down to 1.",
        "Always author simple box/convex collision hulls — never use complex per-poly collision on high-poly Nanite meshes.",
      ],
      bottleneckRule:
        "Never slap 4K textures on small props! Check `Required Texture Resolution` viewport mode and pack ORM channels to keep VRAM under 8 GB GPUs.",
    },
    verificationTaskTitle: "Export a Custom 3D Prop (Blender -> UE 5.8) With Clean Collision",
    verificationTaskInstructions:
      "Import a properly scaled mesh (`SM_*`) with correct pivot at base, clean UV/material assignment, simple collision volume, and Nanite enabled where appropriate.",
    verificationRubric:
      "Screenshot of Static Mesh Editor showing clean pivot, simple collision wireframe, and proper world scale next to the UE Mannequin.",
    conceptQuestions: [
      "How does channel-packing ORM (Occlusion/Roughness/Metallic) into one texture save GPU memory bandwidth and VRAM?",
      "How does Nanite render millions of triangles efficiently using 128-triangle meshlet clusters?",
      "Why is using Complex Per-Poly collision on a high-poly mesh terrible for CPU physics performance?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/SM_*.uasset"],
      description: "Verifies imported Static Mesh (SM_*.uasset) in your UE 5.8 project.",
    },
  },
  {
    id: "S1-09",
    stageId: "S1",
    order: 9,
    chapterLabel: "Animation",
    title: "Skeletal Rigging, Control Rig & Animation Blueprints",
    pillar: "Character Animation",
    creator: "Control Rig & Animation in Unreal Engine 5",
    summary:
      "Bring characters to life: Skeletons, IK Rig & Retargeting, Blend Spaces, Animation State Machines, Montages with AnimNotifies, and procedural in-engine Control Rig.",
    youtubeVideoId: "hhcpSXJ2zak",
    courseTitle: "Control Rig #1: Intro & Your First Controls | Unreal Engine",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "CPU SIMD vs. GPU Vertex Skinning",
      title: "Bone Matrix Palettes, Parallel Anim Eval & Skeletal LODs",
      explanation:
        "Every frame an animated character evaluates its bone hierarchy (pose graph + IK) on CPU worker threads using SIMD instructions, uploads a compact array of 4×3 bone transform matrices to the GPU, and the GPU vertex shader blends each vertex across up to 4 influencing bones (GPU Skinning).",
      keyMechanics: [
        "Fast-Path Animation Blueprints skip Blueprint VM entirely by reading variables directly in native C++.",
        "Animation Update Rate Optimization (URO) ticks distant crowd characters at 15–30Hz instead of 60Hz.",
        "Bone count directly scales matrix upload size and vertex shader math — drop finger/facial bones on distant Skeletal Mesh LODs.",
      ],
      bottleneckRule:
        "Look for the lightning-bolt Fast Path icon on your AnimGraph nodes and configure Skeletal Mesh LODs so background characters don't evaluate 150+ bones.",
    },
    verificationTaskTitle: "Wire a Responsive Control Rig or Locomotion AnimBP",
    verificationTaskInstructions:
      "Create or customize an Animation Blueprint (`ABP_*`) or Control Rig (`CR_*`) with Idle/Walk/Run transitions or procedural foot/aim IK, and capture it active in PIE.",
    verificationRubric:
      "Screenshot of AnimGraph / Control Rig node graph + live character in viewport. Student explains CPU pose evaluation vs. GPU vertex skinning.",
    conceptQuestions: [
      "What part of character animation runs on the CPU and what part runs on the GPU?",
      "What does the Animation Blueprint 'Fast Path' icon mean for CPU performance?",
      "How do Animation Montages and AnimNotifies synchronize sword swings or footsteps with gameplay code?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/ABP_*.uasset", "Content/**/CR_*.uasset"],
      description: "Verifies an Animation Blueprint (ABP_*) or Control Rig (CR_*) asset.",
    },
  },
  {
    id: "S1-10",
    stageId: "S1",
    order: 10,
    chapterLabel: "VFX",
    title: "Niagara Real-Time VFX (CPU & GPU Particle Systems)",
    pillar: "Visual Effects",
    creator: "UE5 Niagara Full Course | Complete Beginner Guide",
    summary:
      "Build crisp real-time visual effects from scratch: Niagara Emitters vs. Systems, Spawn/Update modules, Sprite/Mesh/Ribbon renderers, collision forces, and triggering VFX from gameplay.",
    youtubeVideoId: "NcJ1ZP7tFUk",
    courseTitle: "Unreal Engine 5 Niagara Full Course | Complete Beginner Guide",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "GPU Compute Shaders & Fill-Rate Overdraw",
      title: "CPU vs. GPU Niagara Emitters & Why Translucent Smoke Kills FPS",
      explanation:
        "CPU Niagara particles can trigger gameplay events and complex raycasts, but cap out around a few thousand particles. GPU Niagara runs massively parallel Compute Shaders across thousands of GPU cores (100,000+ sparks easily) — yet even 20 huge overlapping translucent smoke sprites close to the camera can crush GPU pixel fill-rate via overdraw.",
      keyMechanics: [
        "GPU Sim emits must set Fixed Bounds (the CPU cannot read back GPU particle positions every frame without stalling).",
        "Translucent Overdraw: every stacked alpha-blended pixel executes the fragment shader repeatedly on the same screen pixel.",
        "Use Cutout Bounding Geometry (tight alpha polygons) on smoke/fire sprites to trim wasted transparent pixels.",
      ],
      bottleneckRule:
        "Always check `Quad Overdraw` view mode after placing smoke/fire VFX — shrink transparent margins and limit particle count when the camera approaches.",
    },
    verificationTaskTitle: "Create & Trigger a Gameplay-Ready Niagara VFX System (`NS_*`)",
    verificationTaskInstructions:
      "Build a Niagara System (`NS_*`) combining at least 2 emitters (e.g., core glow + GPU sparks or embers) with fixed bounds, place or trigger it in-level, and capture a live viewport screenshot.",
    verificationRubric:
      "Screenshot of Niagara System graph + active VFX in scene. Student explains GPU Compute vs. CPU simulation tradeoffs and translucent overdraw.",
    conceptQuestions: [
      "When should a Niagara Emitter run on the GPU versus the CPU?",
      "Why do GPU Niagara emitters require Fixed Bounds?",
      "Why can 15 huge overlapping smoke particles drop FPS harder than 50,000 tiny sparks?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/NS_*.uasset"],
      description: "Verifies Niagara System (NS_*.uasset) created in your UE 5.8 project.",
    },
  },
  {
    id: "S1-11",
    stageId: "S1",
    order: 11,
    chapterLabel: "Audio & Music",
    title: "MetaSounds Sound Design & Adaptive Game Music",
    pillar: "Audio & Music",
    creator: "Dynamic Music & MetaSounds in UE5",
    summary:
      "Master procedural audio and dynamic scoring in UE 5.8: MetaSound graphs, pitch/filter randomization to prevent ear fatigue, 3D spatial attenuation, Sound Classes/Mixes, and reactive combat/exploration music stems.",
    youtubeVideoId: "5hfMsGZwYFI",
    courseTitle: "Create Dynamic Music in Unreal Engine 5 with MetaSounds",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "Audio DSP Thread, Sample Buffers & DAC",
      title: "How Game Audio Actually Runs on CPU/Audio Hardware Without Crackling",
      explanation:
        "Unreal mixes audio on a dedicated high-priority Audio Render Thread outputting PCM samples at 48,000 samples/second (48kHz) into fixed hardware DMA buffers (e.g., 512 or 1024 samples = ~10–21ms latency). If the Audio Thread misses a single buffer deadline, players immediately hear harsh pops/crackles.",
      keyMechanics: [
        "Voice Concurrency Limits: Cap simultaneous footsteps/gunshots (e.g., max 8–16 active voices) so explosions don't starve the DSP thread.",
        "Streaming vs. Load-on-Demand: Long background music streams in tiny chunks from SSD; short UI/combat SFX decompress cleanly in RAM.",
        "MetaSounds generate sample-accurate procedural variation without storing 20 duplicate `.wav` files in RAM/disk.",
      ],
      bottleneckRule:
        "Always assign Sound Concurrency rules to rapid-fire SFX and stream long music tracks so audio never spikes RAM or causes buffer underruns.",
    },
    verificationTaskTitle: "Build an Interactive MetaSound SFX or Adaptive Music Graph (`MS_*`)",
    verificationTaskInstructions:
      "Create a MetaSound Source (`MS_*`) with at least one real-time parameter (e.g., intensity/pitch/trigger) driven by a Blueprint event or volume, and capture the MetaSound graph.",
    verificationRubric:
      "Screenshot of MetaSound graph wired to gameplay trigger. Student explains 48kHz audio buffers, voice concurrency, and RAM vs. streaming tradeoffs.",
    conceptQuestions: [
      "What causes audio crackling/popping at the hardware buffer level, and how do Sound Concurrency limits prevent it?",
      "Why should long 4-minute music stems stream from disk while short 0.2s UI clicks stay resident in RAM?",
      "How does MetaSounds eliminate repetitive 'machine-gun' footstep audio?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/MS_*.uasset"],
      description: "Verifies MetaSound asset (MS_*.uasset) created in your UE 5.8 project.",
    },
  },
  {
    id: "S1-12",
    stageId: "S1",
    order: 12,
    chapterLabel: "UI & Feel",
    title: "UMG UI/HUD Architecture, Responsive Menus & Game Feel ('Juice')",
    pillar: "UI/UX & Game Feel",
    creator: "Unreal Engine 5 UI / UMG Blueprint Mastery",
    summary:
      "Design responsive HUDs, pause menus, and tactile game feel: Canvas/Overlay/HorizontalBox anchoring across aspect ratios, event-driven UI updates (no Tick bindings!), hitstop, camera shake, and input buffering.",
    youtubeVideoId: "cMb0fhyM-bw",
    courseTitle: "Learn User Interface Blueprint Coding in Unreal Engine 5 (UMG)",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "Input-to-Photon Latency & Slate Layout",
      title: "Why UMG Property Bindings Kill Frame Time & How Input Latency Feels",
      explanation:
        "Every UMG property binding evaluates every single frame on the Game Thread and forces Slate layout invalidation passes. Meanwhile, tactile 'game feel' depends on total Input-to-Photon latency: mouse/controller USB polling (1–8ms) → Game Thread input sampling → Render/GPU queue → Display scanout (16.6ms @ 60Hz).",
      keyMechanics: [
        "Event-Driven UI: Push updates to `WBP_HUD` ONLY when Health/Score changes via Event Dispatchers — never use per-frame function bindings.",
        "Wrap static HUD subtrees in `InvalidationBox` / `RetainerBox` so Slate caches their GPU vertex geometry.",
        "Input Buffering (100–150ms) and Coyote Time make controls feel crisp even on 60Hz displays.",
      ],
      bottleneckRule:
        "Eliminate every red 'Bind' dropdown on HUD text/bars and drive widgets strictly from gameplay events.",
    },
    verificationTaskTitle: "Build an Event-Driven UMG HUD (`WBP_*`) + Feedback Trigger",
    verificationTaskInstructions:
      "Create a responsive UMG Widget Blueprint (`WBP_HUD` or `WBP_Menu`) anchored properly for 16:9 and ultrawide, updated purely via events (zero Tick/property bindings), and show it in PIE.",
    verificationRubric:
      "Screenshot of UMG Designer hierarchy + live HUD in PIE. Student explains why event-driven UI beats per-frame UMG bindings and how input-to-photon latency works.",
    conceptQuestions: [
      "Why are per-frame UMG property bindings a major hidden CPU bottleneck compared to Event Dispatchers?",
      "What happens to UI layout on a 21:9 ultrawide monitor if you leave anchors at top-left instead of stretching/anchoring properly?",
      "Name 3 micro-feedback techniques that turn stiff gameplay into tactile 'juicy' feel.",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/WBP_*.uasset"],
      description: "Verifies UMG Widget Blueprint (WBP_*.uasset) created in your UE 5.8 project.",
    },
  },
  {
    id: "S1-13",
    stageId: "S1",
    order: 13,
    chapterLabel: "Systems & AI",
    title: "AI StateTree, SaveGame Persistence & Performance Profiling",
    pillar: "AI & Optimization",
    creator: "UE5 State Trees AI Overview",
    summary:
      "Architect intelligent NPCs and rock-solid player progression: UE 5.8 StateTree (modern successor to Behavior Trees), AI Perception, NavMesh navigation, `USaveGame` serialization, and profiling with `stat unit` & Unreal Insights.",
    youtubeVideoId: "MuWRxuz1bjE",
    courseTitle: "Unreal Engine 5 Tutorial - State Trees Part 1: Overview",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "CPU Frame Budget (16.6ms) & Spatial Queries",
      title: "Diagnosing CPU vs. GPU Bottlenecks & Controlling AI NavMesh Cost",
      explanation:
        "At 60 FPS you have exactly 16.67 milliseconds per frame (at 120 FPS only 8.33ms). `stat unit` splits every frame into `Game` (CPU gameplay/AI), `Draw` (CPU render thread), and `GPU` (graphics card). Whichever number is highest is your real bottleneck — optimizing the other two gives 0 FPS gain.",
      keyMechanics: [
        "NavMesh A* pathfinding queries spike CPU if 50 enemies repath every frame — stagger AI path requests across frames.",
        "AI Sight Perception performs line-of-sight physics traces; tune detection intervals and max sight radius.",
        "Always profile in a Standalone/Development build, never solely inside the Editor viewport (Editor UI adds heavy overhead).",
      ],
      bottleneckRule:
        "Run `stat unit` first: if `GPU > Game`, reducing AI code won't raise FPS; if `Game > GPU`, lowering graphics settings won't raise FPS.",
    },
    verificationTaskTitle: "Build a StateTree AI Agent + SaveGame Slot + `stat unit` Capture",
    verificationTaskInstructions:
      "Implement a basic StateTree/AI patrolling or chasing agent on a NavMesh (or SaveGame checkpoint) and capture a PIE screenshot with `stat fps` and `stat unit` visible.",
    verificationRubric:
      "Screenshot showing active AI/SaveGame behavior plus `stat unit` readout. Student accurately identifies which thread (Game/Draw/GPU) bounds their current frame.",
    conceptQuestions: [
      "In `stat unit`, if Game=6ms, Draw=5ms, and GPU=21ms, which hardware subsystem is your bottleneck and what FPS are you getting?",
      "Why is UE 5.8 StateTree gaining favor over legacy Behavior Trees + Blackboard setups?",
      "How do you prevent 40 AI enemies from causing CPU frame spikes when pathfinding simultaneously?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/*.umap"],
      description: "Verifies updated project map with NavMesh/AI/SaveGame setup.",
    },
  },
  {
    id: "S1-14",
    stageId: "S1",
    order: 14,
    chapterLabel: "Ship Game",
    title: "Full Game Packaging (Windows `.exe`), PSO Caching & Indie Business",
    pillar: "Shipping & Business",
    creator: "Full UE5 Game Development & Shipping Walkthrough",
    summary:
      "Cross the finish line most solo devs never reach: cooking & packaging a standalone Windows `.exe`, preventing shader stutter with PSO pre-caching, Steamworks/itch.io store conversion, capsule art, trailers, playtesting, pricing & legal basics.",
    youtubeVideoId: "6UlU_FsicK8",
    courseTitle: "Unreal Engine 5 — Full Course for Beginners (End-to-End Build)",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "DirectX 12 / Vulkan Shader PSO Compilation",
      title: "Why PC Games Stutter on First Launch & How PSO Pre-Caching Fixes It",
      explanation:
        "DirectX 12 and Vulkan require your GPU driver to compile HLSL bytecode into vendor-specific GPU microcode (Pipeline State Objects / PSOs) matching each player's exact NVIDIA/AMD/Intel card and driver version. If a shader compiles mid-combat, the frame freezes for 50–300ms (shader compilation stutter).",
      keyMechanics: [
        "Bundled PSO Cache (`PSO Precaching` in UE 5.8) compiles GPU pipelines asynchronously during loading screens instead of mid-gameplay.",
        "Always package a Shipping/Development build and test it on a lower-spec PC (or capped GPU/RAM) before Steam launch.",
        "Cooking strips Editor metadata and compresses assets into fast sequential `.pak` / Zen Store (IoStore) containers.",
      ],
      bottleneckRule:
        "Never wait until launch week to package your first `.exe` — package a playable vertical slice in Month 1 to catch missing cooked assets and PSO stutters early.",
    },
    verificationTaskTitle: "Package a Standalone Playable Windows `.exe` + Launch Plan",
    verificationTaskInstructions:
      "Package a real playable Windows build (`.exe`) from UE 5.8, run it outside the Editor, and submit a screenshot of the packaged game running + your 1-page Vertical Slice & itch.io/Steam launch checklist.",
    verificationRubric:
      "Screenshot of packaged Windows game running standalone + realistic solo launch plan covering vertical slice scope, store capsule/trailer, playtesting, and PSO testing.",
    conceptQuestions: [
      "What hardware/driver process causes 'shader compilation stutter' on DirectX 12 PCs, and how does PSO precaching prevent it?",
      "What is the difference between Editor Play-In-Editor (PIE) and a Cooked/Packaged IoStore Windows build?",
      "What are the 3 highest-leverage elements on a Steam or itch.io store page for turning impressions into wishlists?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiresPackagedExe: true,
      description: "Verifies a packaged Windows .exe build exists inside your UE 5.8 project folder.",
    },
  },

  // =========================================================================
  // STAGE 2: UNREAL ENGINE SOURCE CODE MASTERY & CUSTOM ENGINE (6 MODULES)
  // =========================================================================
  {
    id: "S2-01",
    stageId: "S2",
    order: 15,
    chapterLabel: "Source Ch. 1",
    title: "Cloning & Compiling Unreal Engine 5.8 From GitHub C++ Source",
    pillar: "Engine Source Build",
    creator: "Download & Build Unreal Engine 5 from Source",
    summary:
      "Link Epic Games + GitHub, clone the official `UnrealEngine` repository, run `Setup.bat` & `GenerateProjectFiles.bat`, configure Visual Studio 2022/UBT (`BuildConfiguration.xml`), and compile the engine from raw C++ source.",
    youtubeVideoId: "_7TQynJ_TrQ",
    courseTitle: "How to Download and Build Unreal Engine 5 from Source",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "Multi-Core CPU, RAM & NVMe Build Throughput",
      title: "Hardware Math Behind Compiling 30+ Million Lines of Engine C++",
      explanation:
        "Compiling Unreal Engine from source spawns parallel `cl.exe` (MSVC) compiler workers across every logical CPU core. Each compiler worker consumes ~1.5–2.5 GB of RAM while reading/writing thousands of `.obj` and `.pch` files on SSD.",
      keyMechanics: [
        "RAM-per-Core Rule: On a 16-thread CPU with 16 GB RAM, cap `MaxParallelActions` in `BuildConfiguration.xml` to ~8 so Windows never thrashes the SSD pagefile.",
        "Unity Builds batch multiple `.cpp` files into single translation units to slash header re-parsing time.",
        "Reserve 200–250 GB of fast NVMe space for full source + debug symbols (`.pdb`).",
      ],
      bottleneckRule:
        "If a source compile freezes your PC, RAM paging is the culprit — tune `MemoryPerActionBytes` in `BuildConfiguration.xml`.",
    },
    verificationTaskTitle: "Configure Visual Studio + Engine Source Build Plan",
    verificationTaskInstructions:
      "Verify Epic-GitHub access, inspect `BuildConfiguration.xml` settings tuned for your PC's RAM/CPU core count, and document the Engine/Source/Runtime vs. Editor vs. Developer module tree.",
    verificationRubric:
      "Student accurately explains UBT/UHT, `BuildConfiguration.xml` memory tuning for their exact PC hardware, and Engine module hierarchy.",
    conceptQuestions: [
      "What are the distinct roles of Unreal Build Tool (UBT) and Unreal Header Tool (UHT)?",
      "Why can running 16 parallel C++ compiler actions on a 16 GB RAM PC make the build SLOWER instead of faster?",
      "What lives inside Engine/Source/Runtime versus Engine/Source/Editor?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Engine Source Architecture Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S2-02",
    stageId: "S2",
    order: 16,
    chapterLabel: "Source Ch. 2",
    title: "Core Engine Internals: `UObject`, Reflection System & Garbage Collection",
    pillar: "Engine Core C++",
    creator: "UE5 C++ Fundamentals: Reflection & Garbage Collection",
    summary:
      "Look under the hood of Unreal's C++ runtime: how UHT generates `.generated.h` reflection metadata (`UClass`, `FProperty`), how Mark-and-Sweep Garbage Collection traces roots, `FName` hash tables, and `TSoftObjectPtr`.",
    youtubeVideoId: "eP3DFpsWABc",
    courseTitle: "UE5 C++ Fundamentals: Reflection & Garbage Collection",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "Custom Memory Allocators (`FMallocBinned2`) & GC Pauses",
      title: "How Unreal Allocates RAM Faster Than Standard `malloc` & Avoids GC Hitches",
      explanation:
        "Unreal replaces the OS allocator with binned pool allocators (`FMallocBinned2` / `Mimalloc`) aligned to 64-byte CPU cache lines to prevent fragmentation. Every ~60 seconds, Unreal's parallel Mark-and-Sweep GC walks every reachable `UObject` reference — millions of small `UObject` allocations create noticeable GC frame spikes.",
      keyMechanics: [
        "Pool Allocators pre-slice fixed-size memory blocks so allocating a 64-byte struct requires zero OS kernel syscall.",
        "Clustering groups static sub-objects (like Material expressions) into one GC token so GC traverses 1 node instead of 500.",
        "Use raw C++ structs (`USTRUCT`) instead of `UObject` for high-frequency data like inventory items or bullets.",
      ],
      bottleneckRule:
        "Never spawn thousands of short-lived `UObject` instances per second — pool Actors or represent high-count entities as lightweight `USTRUCT` arrays.",
    },
    verificationTaskTitle: "Trace `UClass` Reflection & Memory/GC Lifecycle",
    verificationTaskInstructions:
      "Inspect a `.generated.h` file in your UE 5.8 C++ project (or write a C++ class demonstrating `TWeakObjectPtr`, `TSoftObjectPtr`, and `USTRUCT` pooling) and explain how GC traces it.",
    verificationRubric:
      "Technical breakdown accurately tracing UHT `.generated.h` reflection, GC root-set marking, and `FMallocBinned2` cache alignment.",
    conceptQuestions: [
      "How does Unreal achieve runtime reflection in standard C++ (which lacks built-in reflection)?",
      "Why does spawning 5,000 `UObject` bullets cause GC frame hitches whereas a `TArray<FBulletStruct>` does not?",
      "What is the difference between `TObjectPtr<T>`, `TWeakObjectPtr<T>`, and `TSoftObjectPtr<T>`?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Core Engine Internals Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S2-03",
    stageId: "S2",
    order: 17,
    chapterLabel: "Source Ch. 3",
    title: "Multithreading, TaskGraph, `UE::Tasks` & Engine Subsystems",
    pillar: "Concurrency & Architecture",
    creator: "Unreal Fest — Multithreading in Unreal Engine",
    summary:
      "Unlock all CPU cores safely: TaskGraph / `UE::Tasks::Launch`, `FRunnable` background threads, marshaling results back to the Game Thread, and organizing global systems with `UGameInstanceSubsystem` and `UWorldSubsystem`.",
    youtubeVideoId: "XJMyNM8xmS0",
    courseTitle: "How to Benefit from Multithreading in Your Unreal Engine Projects (Unreal Fest)",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "Multi-Core CPU Cache Coherence & False Sharing",
      title: "Why Naive Mutexes Stall Cores & How Lock-Free Queues Scale",
      explanation:
        "Modern desktop CPUs have 8–24+ cores, each with its own private L1/L2 cache. When two cores write to adjacent variables inside the same 64-byte cache line ('False Sharing'), the CPU hardware MESI coherence protocol constantly invalidates both caches, making multithreaded code SLOWER than single-threaded code.",
      keyMechanics: [
        "`UObject` creation, Actor spawning, and Scene updates MUST stay on the Game Thread.",
        "Pure math, procedural mesh generation, JSON/network parsing, and path queries run cleanly on `UE::Tasks` worker threads.",
        "Use `TQueue<T, EQueueMode::Mpsc>` (lock-free multi-producer single-consumer queue) to hand worker results back to the Game Thread without mutex stalls.",
      ],
      bottleneckRule:
        "Keep worker tasks coarse enough (>0.1ms of work) so TaskGraph scheduling overhead never exceeds the computation saved.",
    },
    verificationTaskTitle: "Design an Async Background Worker + Game-Thread Handoff",
    verificationTaskInstructions:
      "Write a `UWorldSubsystem` or `UE::Tasks::Launch` C++ snippet that computes heavy data off-thread and safely delivers results back to the Game Thread via `AsyncTask(ENamedThreads::GameThread, ...)`.",
    verificationRubric:
      "Code/explanation respects Game Thread ownership of UObjects, avoids mutex contention/false sharing, and cleanly synchronizes lifetime.",
    conceptQuestions: [
      "What crashes immediately if you call `GetWorld()->SpawnActor()` from a background worker thread?",
      "Explain 'False Sharing' on a 64-byte CPU cache line and how it silently wrecks multithreaded speedups.",
      "Why are Unreal Subsystems (`UWorldSubsystem`, `UGameInstanceSubsystem`) cleaner than stuffing everything into `AGameMode`?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Concurrency & Subsystem Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S2-04",
    stageId: "S2",
    order: 18,
    chapterLabel: "Source Ch. 4",
    title: "Custom Editor Extensions, Plugins & Native Slate UI",
    pillar: "Engine Tooling",
    creator: "Unreal Engine 5 Slate Editor Tooling",
    summary:
      "Turn Unreal Engine into your own custom studio toolset: create Editor-only C++ plugins, build custom dockable Editor windows in Slate (`SCompoundWidget`), custom Details panel customizations, and custom asset pipelines.",
    youtubeVideoId: "w7GpKcmxNlo",
    courseTitle: "Unreal Engine 5 Slate Episode 1 — Building Custom Editor Windows",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "Modular DLL/Binary Separation (Editor vs. Runtime)",
      title: "Why Engine Plugins Split Runtime & Editor Binaries",
      explanation:
        "Unreal compiles each module into isolated binaries controlled by `.uplugin` loading phases (`Runtime` vs. `Editor`). Keeping Slate tools in an `Editor` module guarantees zero Editor bloat, zero Slate overhead, and zero reflection footprint inside your players' packaged `.exe`.",
      keyMechanics: [
        "Slate renders the entire Unreal Editor UI itself via direct GPU batching — UMG is actually a Blueprint wrapper around Slate.",
        "Proper `.Build.cs` dependencies (`PrivateDependencyModuleNames`) keep incremental C++ compile times fast.",
        "Always isolate custom workflows into Plugins first before modifying core Engine files.",
      ],
      bottleneckRule:
        "Rule of Engine Customization: 90% of custom features belong in a C++ Plugin (zero engine rebuild needed); only modify Engine source when no plugin hook exists.",
    },
    verificationTaskTitle: "Build a Custom Slate Editor Window Plugin",
    verificationTaskInstructions:
      "Create an Editor Standalone Window Plugin inside UE 5.8 using Slate (`SNew(SVerticalBox)`) with at least one interactive button that queries or modifies Actors in the open level.",
    verificationRubric:
      "Screenshot of custom Slate Editor tab running inside UE 5.8 + `.uplugin` / `.Build.cs` explanation.",
    conceptQuestions: [
      "Why should you build custom tools as an `Editor` module inside a Plugin rather than editing core Engine files directly?",
      "What is the architectural relationship between Slate and UMG?",
      "How does `.Build.cs` (`Public` vs. `Private` dependencies) impact C++ compile times?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Custom Editor & Slate Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S2-05",
    stageId: "S2",
    order: 19,
    chapterLabel: "Source Ch. 5",
    title: "Rendering Internals: RHI, Render Dependency Graph (RDG) & Custom HLSL",
    pillar: "Graphics & Shaders",
    creator: "Ghislain Girardot — C++ Compute Shader Dispatch & RDG (2h13m)",
    summary:
      "Master Unreal's actual C++ graphics engine: writing `.usf`/`.ush` HLSL shaders, `FGlobalShader`, dispatching GPU Compute Shaders via Render Dependency Graph (RDG), `FSceneViewExtensionBase`, and injecting custom rendering passes.",
    youtubeVideoId: "NxIaXLoLp5I",
    courseTitle: "Understanding C++ Compute Shader Dispatch and RDG in Unreal Engine",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "GPU Compute Queues, Thread Groups & RDG Barriers",
      title: "How DirectX 12 / Vulkan Execute Your Custom Compute Shader on GPU Silicon",
      explanation:
        "GPUs execute Compute Shaders in 3D Thread Groups (e.g., `[numthreads(8, 8, 1)]` = 64 threads, matching 1 AMD wavefront or 2 NVIDIA warps). RDG automatically tracks which render pass writes vs. reads each GPU texture, inserting exact DX12/Vulkan resource barriers and aliasing transient VRAM buffers so memory usage stays minimal.",
      keyMechanics: [
        "RHI (Rendering Hardware Interface) abstracts DX12, Vulkan, and Metal behind one C++ API.",
        "RDG builds a Directed Acyclic Graph (DAG) of GPU passes each frame, culling unused passes and managing async compute synchronization.",
        "Always size `[numthreads]` to multiples of 32/64 so GPU SIMD lanes aren't left idle.",
      ],
      bottleneckRule:
        "Use RenderDoc to capture a live GPU frame and inspect every RDG pass, resource barrier, and shader register count directly.",
    },
    verificationTaskTitle: "Architect a Custom RDG Compute Shader / SceneViewExtension Pass",
    verificationTaskInstructions:
      "Follow the RDG pipeline to map out or compile a custom `FGlobalShader` HLSL shader + `FSceneViewExtensionBase` pass in UE 5.8, and explain your `[numthreads]` sizing and RDG resource transitions.",
    verificationRubric:
      "Technical walkthrough or screenshot of custom HLSL shader/RDG pass demonstrating grasp of `FGlobalShader`, RDG resource graphs, and GPU thread groups.",
    conceptQuestions: [
      "What problem does the Render Dependency Graph (RDG) solve on DirectX 12 and Vulkan GPUs?",
      "Why should Compute Shader `[numthreads(X,Y,Z)]` multiply to a multiple of 32 or 64?",
      "How does `FSceneViewExtensionBase` let you inject custom render passes without modifying core Unreal Engine source files?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Rendering Pipeline & RDG Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S2-06",
    stageId: "S2",
    order: 20,
    chapterLabel: "Source Ch. 6",
    title: "Chaos Physics Internals, Custom Engine Modules & Fork Maintenance",
    pillar: "Custom Engine Engineering",
    creator: "Unreal Fest — Chaos Physics Workflows & Internals",
    summary:
      "Customize Chaos physics solvers and engine systems safely, manage your own Git fork of Unreal Engine across 5.8 → 5.9 upstream merges, and ship standalone custom-engine builds cleanly.",
    youtubeVideoId: "t_jyTILDYo8",
    courseTitle: "Non-Destructive Workflows for Chaos Physics in UE5 (Unreal Fest)",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "Physics Sub-Stepping & 64-Bit Large World Coordinates",
      title: "Fixed Timestep Stability & Double-Precision (`LWC`) Floating-Point Math",
      explanation:
        "Physics integrators explode if delta-time fluctuates wildly during frame drops — Chaos supports fixed-timestep async physics simulation on a separate thread. Furthermore, UE5 shifted world coordinates from 32-bit `float` (which jitters past ~20 km from origin) to 64-bit `double` (Large World Coordinates).",
      keyMechanics: [
        "Async Physics Tick runs Chaos at a fixed rate (e.g., 60Hz) independent of variable render FPS.",
        "32-bit floats lose sub-millimeter precision far from (0,0,0); UE 5.8 LWC doubles maintain precision across solar-system scales while converting to camera-relative floats for GPU shaders.",
        "Isolate custom engine patches with clear `// AXIS_CUSTOM_BEGIN` markers so rebasing onto new UE versions stays painless.",
      ],
      bottleneckRule:
        "Never edit engine core files for something a Plugin or Engine Subsystem can hook — every custom engine line is maintenance debt on the next UE upgrade.",
    },
    verificationTaskTitle: "Author a Custom Engine Maintenance & Chaos Physics Strategy",
    verificationTaskInstructions:
      "Document your exact fork-branching strategy (upstream tracking + isolated custom commits) and test/configure Chaos async physics sub-stepping in a UE 5.8 physics stress scene.",
    verificationRubric:
      "Demonstrates disciplined Git fork strategy for UE source upgrades plus accurate grasp of Chaos fixed-timestep physics and 64-bit LWC math.",
    conceptQuestions: [
      "Why do variable render frame rates break physics stability without async/fixed-timestep simulation?",
      "Why does UE5 use 64-bit `double` on the CPU (LWC) yet still send camera-relative 32-bit `float` positions to GPU shaders?",
      "How do you keep a customized Unreal Engine fork cleanly upgradeable when Epic releases UE 5.9?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Engine Fork & Chaos Milestone — verified via In-App Technical Rubric.",
    },
  },

  // =========================================================================
  // STAGE 3: STUDIO-GRADE ARCHITECTURE, MULTIPLAYER & TECHNICAL DIRECTION (6 MODULES)
  // =========================================================================
  {
    id: "S3-01",
    stageId: "S3",
    order: 21,
    chapterLabel: "Studio 1",
    title: "Server-Authoritative Multiplayer, Replication, RPCs & Iris Netcode",
    pillar: "Multiplayer Networking",
    creator: "Multiplayer Replication Basics in Unreal Engine 5",
    summary:
      "Master real-time networked games: Server Authority vs. Client Proxy (`ROLE_Authority`, `AutonomousProxy`, `SimulatedProxy`), `UPROPERTY(ReplicatedUsing=OnRep_*)`, Server/Client/Multicast RPCs, Net Relevancy, and Iris replication.",
    youtubeVideoId: "ef6SeknakeU",
    courseTitle: "Multiplayer Replication Basics in Unreal Engine 5",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "NIC, UDP Packets, MTU & Bandwidth Budgets",
      title: "Why Games Use UDP Instead of TCP & How Packet Loss Breaks Naive Netcode",
      explanation:
        "TCP guarantees ordered delivery by stalling the entire stream whenever one packet drops ('Head-of-Line Blocking'), causing brutal rubber-banding. Unreal's NetDriver runs custom reliability over raw UDP packets sized under the ~1200–1400 byte Ethernet MTU to avoid IP fragmentation across internet routers.",
      keyMechanics: [
        "Server Authority: Never trust client-reported damage or positions — clients send *inputs*, server simulates truth.",
        "Net Cull Distance & Relevancy stop the server from sending enemy state across the map to players who can't see them.",
        "Use RepNotifies (`OnRep_`) for state sync instead of spamming Multicast RPCs (late joiners miss old RPCs!).",
      ],
      bottleneckRule:
        "Test every multiplayer mechanic with Unreal's built-in Network Emulation (`PktLag=120`, `PktLoss=3`) from Day 1 — localhost 0ms ping hides every real netcode bug.",
    },
    verificationTaskTitle: "Build a Server-Authoritative Replicated Mechanic Tested Under 120ms Lag",
    verificationTaskInstructions:
      "Build a 2-player Listen-Server test in UE 5.8 using a RepNotify state change + Server RPC, enable simulated 120ms lag in PIE Net Emulation, and capture both client windows staying in sync.",
    verificationRubric:
      "Screenshot showing 2 synced PIE multiplayer windows with clean Server Authority + RepNotify design and clear UDP/MTU networking knowledge.",
    conceptQuestions: [
      "Why do real-time action games use custom reliability over UDP instead of standard TCP?",
      "Why should persistent world state (like a door being open) use a Replicated variable / RepNotify instead of a Multicast RPC?",
      "What is the difference between `Authority`, `AutonomousProxy`, and `SimulatedProxy`?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Multiplayer Replication Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S3-02",
    stageId: "S3",
    order: 22,
    chapterLabel: "Studio 2",
    title: "Gameplay Ability System (GAS) — Scalable Combat & Prediction",
    pillar: "Gameplay Architecture",
    creator: "Unreal Engine Gameplay Ability System (GAS) Setup",
    summary:
      "Adopt Epic's AAA combat framework used in Fortnite and studio RPGs: `UAbilitySystemComponent`, `UAttributeSet`, `UGameplayAbility`, `UGameplayEffect`, `FGameplayTag`, and client-side ability prediction.",
    youtubeVideoId: "1QgGyndH_u4",
    courseTitle: "Unreal Engine's Gameplay Ability System — Part 1: The Setup",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "Client Prediction & Deterministic Rollback",
      title: "Hiding 100ms Internet Speed-of-Light Latency With Predictive Execution",
      explanation:
        "Light traveling through fiber optic cables across a continent takes ~40–100ms round-trip — a physical hardware limit no code can break. GAS hides this latency by executing your attack/dash speculatively on your local CPU immediately using a Prediction Key, then cleanly rolling back only if the authoritative server disagrees.",
      keyMechanics: [
        "GameplayTags replace brittle string/enum spaghetti with hierarchical bit-indexed tags (`Status.Debuff.Stunned`).",
        "AttributeSets cleanly separate Base Value (permanent stat) vs. Current Value (temporary buff/debuff).",
        "Prediction Keys tie client-predicted animations/VFX to the server's confirmation packet.",
      ],
      bottleneckRule:
        "Use GAS for any game with 5+ abilities, buffs/debuffs, or multiplayer combat — it prevents exponential `if/else` state bugs.",
    },
    verificationTaskTitle: "Architect a GAS AttributeSet + GameplayEffect Damage/Cooldown Flow",
    verificationTaskInstructions:
      "Enable the GameplayAbilities plugin in UE 5.8, wire an `AbilitySystemComponent` + basic Health/Stamina `AttributeSet` + `GameplayEffect`, and document your GameplayTag hierarchy.",
    verificationRubric:
      "Demonstrates working GAS setup or concrete C++ AttributeSet/GameplayEffect design plus clear grasp of client-side prediction.",
    conceptQuestions: [
      "How does GAS Client-Side Prediction make a 100ms-ping game feel instantaneous?",
      "Why does an `AttributeSet` distinguish between `BaseValue` and `CurrentValue`?",
      "How do GameplayTags prevent tangled `if (bIsStunned && !bIsDashing && !bIsReloading)` code?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "GAS Architecture Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S3-03",
    stageId: "S3",
    order: 23,
    chapterLabel: "Studio 3",
    title: "Procedural Worlds (PCG) & World Partition Open-World Streaming",
    pillar: "Large Worlds & PCG",
    creator: "PCG with World Partition in Unreal Engine 5",
    summary:
      "Build vast worlds as a solo developer: Procedural Content Generation (PCG) biome graphs, spline roads, World Partition spatial grid cells, Data Layers, and Hierarchical LODs (HLODs).",
    youtubeVideoId: "0Ss1E4bIkF4",
    courseTitle: "How to Use PCG with World Partition in Unreal Engine 5",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "NVMe Async Streaming, RAM Pools & HLODs",
      title: "Streaming Gigabytes of Open World Smoothly Into Fixed RAM/VRAM Budgets",
      explanation:
        "An open world is far too large to fit into 16 GB RAM or 8 GB VRAM at once. World Partition slices the map into spatial grid cells loaded asynchronously from NVMe SSD into memory as the player moves, while distant unloaded cells render as lightweight baked HLOD proxies.",
      keyMechanics: [
        "Texture Streaming Pool (`r.Streaming.PoolSize`): Exceeding VRAM pool causes blurry low-res textures to pop in.",
        "PCG outputs Instanced Static Meshes partitioned per grid cell so streaming unloads distant forest cells cleanly.",
        "Data Layers let you stream alternate world states (e.g., ruined vs. intact city) without duplicating the whole map.",
      ],
      bottleneckRule:
        "Watch for `TEXTURE STREAMING POOL OVER BUDGET` warnings in red — they directly reveal excessive VRAM demand per grid cell.",
    },
    verificationTaskTitle: "Generate a PCG Biome Inside a World Partition Map",
    verificationTaskInstructions:
      "Create a World Partition map with a PCG Graph scattering rocks/foliage by terrain slope/surface sampler, verify cell loading bounds, and upload a screenshot.",
    verificationRubric:
      "Screenshot of PCG graph + populated partitioned terrain. Student explains World Partition streaming cells, HLODs, and VRAM streaming pool budgets.",
    conceptQuestions: [
      "How do World Partition grid cells and HLODs let a massive open world run inside an 8 GB VRAM GPU?",
      "Why does PCG pair so naturally with Instanced Static Meshes and World Partition?",
      "What causes the red `TEXTURE STREAMING POOL OVER BUDGET` message in Unreal Engine?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "PCG & World Partition Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S3-04",
    stageId: "S3",
    order: 24,
    chapterLabel: "Studio 4",
    title: "Cross-Platform Graphics Scaling, Profiling & Hardware Optimization",
    pillar: "Performance Engineering",
    creator: "Unreal Fest Orlando 2025 — Technical Profiling Guide",
    summary:
      "Scale one game cleanly from high-end RTX desktops down to mid-range laptops and handheld APUs (Steam Deck): GPU Visualizer (`Ctrl+Shift+,`), Unreal Insights traces, TSR/DLSS/FSR upscaling, and Scalability Groups.",
    youtubeVideoId: "mCZRHljYnZA",
    courseTitle: "Technical Artist's Guide to Profiling in Unreal Engine (Unreal Fest 2025)",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "Discrete GPUs vs. Unified-Memory APUs & Thermal Throttling",
      title: "Scaling From RTX 4090 Desktops to 15W Steam Deck / Laptop APUs",
      explanation:
        "Desktop GPUs have dedicated high-bandwidth GDDR6X VRAM (500–1000 GB/s), while laptops and Steam Deck APUs share slower system LPDDR5 RAM (~80 GB/s) between CPU and GPU AND throttle clock speeds under 15W–45W thermal envelopes.",
      keyMechanics: [
        "Temporal Super Resolution (TSR) renders internally at 60–75% resolution and reconstructs sharp 1080p/4K output — huge GPU fill-rate win.",
        "Profile with `ProfileGPU` (`Ctrl+Shift+,`) to inspect exact millisecond cost of ShadowDepths, BasePass, Lumen, and PostProcess.",
        "Shadow map resolution (`Virtual Shadow Maps` page pool) is often the single largest GPU cost on mid-range hardware.",
      ],
      bottleneckRule:
        "Optimize your heaviest `ProfileGPU` pass first — shaving 0.2ms off a minor post-process pass while ShadowDepths costs 9ms achieves almost nothing.",
    },
    verificationTaskTitle: "Capture & Analyze a Full `ProfileGPU` + Scalability Benchmark",
    verificationTaskInstructions:
      "Run `ProfileGPU` (`Ctrl+Shift+,`) on your UE 5.8 scene, identify your top 3 most expensive GPU passes in milliseconds, and test Low/Medium/High/Epic scalability presets.",
    verificationRubric:
      "Screenshot of GPU Visualizer breakdown + accurate analysis of top 3 frame-time consumers and concrete optimization plan.",
    conceptQuestions: [
      "What is the fundamental memory-bandwidth hardware difference between a desktop RTX GPU and a Steam Deck / laptop APU?",
      "How does TSR / DLSS / FSR save GPU frame time without destroying image sharpness?",
      "How do you open Unreal's built-in GPU Visualizer to see exact per-pass millisecond costs?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Profiling & Hardware Scaling Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S3-05",
    stageId: "S3",
    order: 25,
    chapterLabel: "Studio 5",
    title: "Online Services (EOS / Steam), Crash Telemetry & Modding Architecture",
    pillar: "Live-Ops & Online Services",
    creator: "Epic Online Services (EOS) in Unreal Engine 5",
    summary:
      "Connect your shipped game to real global players: Epic Online Services (EOS) & Steamworks lobbies, NAT punch-through / relay networking, cross-play sessions, automated crash reporting, and clean plugin-based Modding SDKs.",
    youtubeVideoId: "Fd9m4cG2hnU",
    courseTitle: "Unreal Engine 5 Epic Online Services — Set Up EOS for Multiplayer",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "Headless Dedicated Servers, NAT Traversal & Cloud Compute",
      title: "Why Home Routers Block Direct P2P & How Relay/Dedicated Servers Scale",
      explanation:
        "Most players sit behind strict residential NAT firewalls that reject unsolicited inbound UDP packets. EOS/Steam Relay networks route encrypted packets through global edge PoPs without exposing player IP addresses (preventing DDoS), while headless Linux Dedicated Servers run Unreal without any GPU (`-nullrhi`) to host dozens of matches per cloud CPU.",
      keyMechanics: [
        "Headless Linux Server builds strip textures, audio, and GPU rendering (`-nullrhi`), slashing cloud hosting cost per player.",
        "Relay routing hides player home IPs and guarantees near-100% lobby join success across strict carrier-grade NAT.",
        "Automated crash dump telemetry (Sentry / Backtrace / Unreal Crash Reporter) pinpoints rare player-hardware crashes you could never reproduce locally.",
      ],
      bottleneckRule:
        "Calculate your monthly cloud server cost-per-CCU before launching a dedicated-server multiplayer game — P2P Listen Server with EOS Relay is $0/month for indie co-op.",
    },
    verificationTaskTitle: "Design Your Online Services, Relay & Telemetry Blueprint",
    verificationTaskInstructions:
      "Configure EOS/OnlineSubsystem settings (or write your exact indie online architecture covering Listen-Server Relay vs. Dedicated Server economics, crash telemetry, and mod-safe Pak loading).",
    verificationRubric:
      "Clear online systems architecture demonstrating grasp of NAT relay vs. dedicated Linux server tradeoffs and production crash telemetry.",
    conceptQuestions: [
      "Why do home routers break direct peer-to-peer UDP connections, and how do EOS/Steam Relays fix it?",
      "Why do cloud dedicated Unreal servers run on headless Linux with `-nullrhi`?",
      "When should an indie developer choose $0 Listen-Server Co-op over cloud Dedicated Servers?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Online Services & Telemetry Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S3-06",
    stageId: "S3",
    order: 26,
    chapterLabel: "Studio 6",
    title: "Technical Direction, Performance Budgets & Solo-to-Studio Production",
    pillar: "Technical Direction",
    creator: "Unreal Fest Orlando 2025 — Performant Worlds at Production Scale",
    summary:
      "Synthesize everything into Principal-level Technical Direction: establishing hard frame/memory budgets on Day 1, automated CI/CD nightly packaging (BuildGraph), Shared DDC, vertical slice kill/greenlight gates, and building sustainable studio IP.",
    youtubeVideoId: "71c5yv-XeY8",
    courseTitle: "Optimizing Niagara & Performant Worlds at Scale (Unreal Fest 2025)",
    startSec: 0,
    endSec: null,
    hardwareDeepDive: {
      subsystem: "CI/CD Build Farms, Shared DDC & Delta Patching",
      title: "Studio Production Infrastructure That Prevents Broken Builds & Multi-Hour Cooks",
      explanation:
        "As a project grows past 50 GB, manual local packaging steals half a day. Studio pipelines run headless Unreal Automation (`RunUAT BuildCookRun`) nightly on a build machine backed by a Shared Derived Data Cache (DDC) and IoStore container chunking so Steam updates ship 50 MB binary deltas instead of forcing players to redownload 20 GB.",
      keyMechanics: [
        "Hard Frame Budgets set before production (e.g., Game <= 6ms, VFX <= 1.5ms, Lighting <= 4ms, VRAM <= 6 GB) stop performance debt.",
        "Unreal `BuildGraph` automates nightly Windows/Steam packaging + automated smoke tests.",
        "IoStore / Zen Storage chunk alignment ensures Steam binary diff patches stay tiny.",
      ],
      bottleneckRule:
        "A game that ships cleanly on time with strict scope and locked 60 FPS beats an unfinished 'dream MMO' 100 times out of 100.",
    },
    verificationTaskTitle: "Publish Your Complete Solo-to-Studio Technical Direction Charter",
    verificationTaskInstructions:
      "Author your master Technical Direction Charter for your flagship UE 5.8 game: explicit CPU/GPU/VRAM frame budgets, automated packaging command (`RunUAT BuildCookRun`), vertical slice milestone gates, and commercial release roadmap.",
    verificationRubric:
      "Comprehensive, realistic Principal-level Technical Direction document grounding scope, hardware budgets, CI/CD packaging, and business execution.",
    conceptQuestions: [
      "How do upfront millisecond & VRAM budgets prevent last-minute optimization disasters?",
      "What does `RunUAT BuildCookRun` automate in a solo or studio CI/CD pipeline?",
      "Why does IoStore chunk alignment matter when shipping post-launch patches on Steam?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Capstone Technical Direction Milestone — verified via In-App Technical Rubric.",
    },
  },
];
