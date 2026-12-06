import type { LearningModule } from "@/types/domain";

export const STAGE1_FOUNDATIONS_MODULES: LearningModule[] = [
  {
    id: "S1-01",
    stageId: "S1",
    track: "technical",
    order: 1,
    chapterLabel: "Basics Ch. 1",
    title: "UE 5.8 Editor Fluency, GPU Silicon & Official UE 5.8 MCP Setup",
    pillar: "Foundations (Chapter 1 of 3)",
    summary:
      "Start from true zero the right way: master the Unreal Engine 5.8 editor, understand how a real GPU renders every pixel in your viewport, and see how UE 5.8's official MCP server connects AI agents to your editor.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Core Craft",
        title: "Unreal Engine 5.8 Beginner Tutorial | Getting Started (2026)",
        creator: "UE 5.8 Getting Started",
        youtubeVideoId: "57yLCKqC9m8",
        startSec: 0,
        endSec: null,
        whyItMatters: "Builds muscle memory for viewport navigation, Outliner hierarchy, Details, and UE 5.8 workspace fundamentals.",
      },
      {
        id: "hardware",
        kind: "hardware",
        label: "2. Hardware",
        title: "How Do GPUs Work? — Inside Real Graphics Silicon",
        creator: "Branch Education",
        youtubeVideoId: "U8vE2P01H5o",
        startSec: 0,
        endSec: null,
        whyItMatters: "Before placing a single light or mesh, understand how thousands of parallel GPU cores, shaders, and VRAM actually draw every frame on your screen.",
      },
      {
        id: "ai",
        kind: "ai",
        label: "3. AI-Era",
        title: "Experimental MCP Server Support Walkthrough | State of Unreal 2026",
        creator: "Unreal Engine Official",
        youtubeVideoId: "AlV__BFg8qk",
        startSec: 0,
        endSec: null,
        whyItMatters: "Shows how UE 5.8 officially bridges AI agents to the editor — so you learn from Day 1 to think like a system director, not a button-clicker.",
      },
    ],
    masteryGuide: [
      {
        heading: "Why You Start With Both the Editor and the Silicon Underneath",
        prose: [
          "Most beginners treat a game engine like a magical black box: they drag in meshes, drop in lights, click Play, and panic the moment their frame rate collapses to 19 FPS or a scene refuses to package. Over the next three years, AI agents will happily click those same buttons ten times faster than any human operator. What AI cannot replace is an architect who understands the physical machine executing every command.",
          "Whenever you orbit the Unreal Engine 5.8 viewport, three distinct hardware pipelines work in concert every sixteen milliseconds. Your CPU's Game Thread calculates where your camera and every Actor sit in 3D space. Next, the Render Thread and Rendering Hardware Interface (RHI) translate that spatial scene into DirectX 12 or Vulkan command lists. Finally, your GPU executes thousands of tiny parallel programs across its shader cores, sampling textures out of high-speed VRAM to paint millions of pixels onto your display.",
        ],
        calloutLabel: "Mental Model for Every Future Module",
        calloutBody:
          "Never separate 'engine features' from 'computer hardware.' Every Blueprint node, material node, bone, and audio clip is ultimately a concrete workload scheduled onto CPU cores, RAM bandwidth, GPU ALUs, or SSD I/O.",
      },
      {
        heading: "Directing UE 5.8 AI Agents Without Becoming Dependent",
        prose: [
          "Unreal Engine 5.8's Model Context Protocol (MCP) support allows AI assistants to inspect your scene hierarchy, spawn actors, adjust properties, and draft code directly inside the Editor. Used recklessly by a beginner who cannot read the Outliner or diagnose transform coordinates, AI produces tangled scenes that implode two weeks later. Used by an architect who understands World vs. Local transforms, clean folder taxonomy, and GPU budgets, AI removes hours of mechanical setup while you retain 100% creative and structural authority.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Repetitive scene setup, bulk actor naming/alignment, and boilerplate asset scaffolding via UE 5.8 MCP.",
      humanMustOwn: "Spatial composition, clean Content folder hierarchy, World vs. Local transform verification, and GPU frame budget accountability.",
      auditChecklist: [
        "Verify every AI-spawned actor sits at clean World coordinates with proper pivot orientation.",
        "Confirm no temporary test assets pollute Content/Maps or Content/Blueprints.",
        "Check live viewport FPS and verify Unreal is executing on your dedicated GPU.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "CPU -> RHI -> GPU Frame Pipeline",
      title: "How Your PC Renders Every Live UE 5.8 Frame",
      explanation:
        "Every frame travels from CPU Game Thread (transforms & logic) through the Render Thread (DirectX 12/Vulkan command lists) to thousands of parallel GPU SIMD shader cores reading textures from VRAM.",
      keyMechanics: [
        "Game Thread (CPU): Updates Actor transforms, physics, and player input.",
        "Render Thread + RHI (CPU): Translates visible geometry into GPU draw commands.",
        "GPU Cores + VRAM: Executes vertex/pixel shaders in parallel across millions of pixels 60+ times per second.",
      ],
      bottleneckRule:
        "If an empty viewport runs slowly, verify shader compilation isn't saturating your CPU and confirm Windows assigned your dedicated GPU rather than integrated graphics.",
    },
    verificationTaskTitle: "Create Your UE 5.8.4 Starter Project & Organized Folder Tree",
    verificationTaskInstructions:
      "Create a fresh UE 5.8.4 project inside your Unreal Projects directory, establish Content/Maps, Content/Blueprints, Content/Materials, and Content/Audio, save StarterLevel.umap, and upload a viewport screenshot.",
    verificationRubric:
      "Screenshot shows Unreal Engine 5.8 editor with clean Content hierarchy, Outliner, and saved .umap. Answers demonstrate viewport fluency, GPU parallel architecture understanding, and disciplined MCP AI oversight.",
    conceptQuestions: [
      "What are the distinct roles of the CPU Game Thread, Render Thread, and GPU shader cores during a single frame?",
      "Why are GPUs dramatically faster than CPUs at rendering 3D scenes, and what kind of work still belongs on the CPU?",
      "If an AI agent via UE 5.8 MCP scaffolds actors in your scene, what 3 structural checks must you audit immediately?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/*.umap"],
      description: "Verifies UE 5.8.4 installed, .uproject targeting 5.8, and a saved .umap file.",
    },
  },
  {
    id: "S1-02",
    stageId: "S1",
    track: "technical",
    order: 2,
    chapterLabel: "Basics Ch. 2",
    title: "Project Architecture, Binary `.uasset` Storage & Git LFS Hygiene",
    pillar: "Foundations (Chapter 2 of 3)",
    summary:
      "Learn how Unreal serializes binary assets, why Redirectors break carelessly moved files, how Derived Data Cache (DDC) uses your NVMe SSD, and how to set up bulletproof Git + Git LFS version control.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Core Craft",
        title: "Easy Version Control with Git and GitHub in Unreal Engine 5",
        creator: "Git & GitHub in UE5",
        youtubeVideoId: "Vnjo9KEU2A4",
        startSec: 0,
        endSec: null,
        whyItMatters: "Prevents catastrophic project loss and establishes clean Unreal `.gitignore` + Git LFS binary tracking from Day 1.",
      },
    ],
    masteryGuide: [
      {
        heading: "How Unreal's Binary Asset Graph Actually Works on Disk",
        prose: [
          "Web developers are used to text files that Git can diff and merge line by line. Unreal Engine operates on a completely different storage philosophy: meshes, textures, materials, maps, and even Blueprints are serialized binary packages (`.uasset` and `.umap`) linked together by internal package paths. When you rename or move an asset inside the Content Drawer, Unreal leaves behind a tiny hidden Redirector file pointing old references to the new path until you explicitly run 'Fix Up Redirectors.'",
          "Because binary assets cannot be text-merged, committing gigabytes of raw `.uasset` files directly into standard Git history bloats your repository permanently. Git LFS solves this by storing tiny text pointer files inside Git while keeping heavy binary blobs in dedicated LFS storage. Meanwhile, Unreal's Derived Data Cache (DDC) and Intermediate folders hold gigabytes of platform-specific compiled shaders and cooked thumbnails that regenerate automatically — committing them wastes storage and corrupts cross-machine sync.",
        ],
        calloutLabel: "Storage Hardware Rule",
        calloutBody:
          "Never place an Unreal Engine project inside a cloud-synced OneDrive/Dropbox folder. Constant file locking from cloud sync daemons corrupts `.uasset` writes and destroys NVMe I/O speed during shader compilation.",
      },
    ],
    aiProtocol: {
      aiAutomates: "Generating `.gitignore`, `.gitattributes` LFS rules, and automated asset-naming audit scripts.",
      humanMustOwn: "Running 'Fix Up Redirectors', committing atomic working milestones before risky experiments, and keeping projects on fast local NVMe storage.",
      auditChecklist: [
        "Confirm Intermediate/, Saved/, DerivedDataCache/, and Binaries/ are gitignored.",
        "Confirm `.uasset`, `.umap`, `.fbx`, `.wav`, and `.png` are tracked by Git LFS.",
        "Never rename or move `.uasset` files from Windows File Explorer.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "NVMe SSD Random I/O & Binary Serialization",
      title: "Why NVMe Random Read Speed Dictates Editor Load & Shader Cache Times",
      explanation:
        "Opening a medium UE 5.8 project triggers thousands of small random disk reads across `.uasset` packages and Derived Data Cache blobs.",
      keyMechanics: [
        "Binary `.uasset` packages serialize property graphs directly for fast deserialization into RAM.",
        "Derived Data Cache (DDC) trades NVMe disk space for hours of saved CPU shader/texture re-cooking.",
        "Prefix conventions (`BP_`, `M_`, `MI_`, `SM_`, `T_`, `NS_`, `MS_`, `WBP_`) keep large projects legible to both humans and AI agents.",
      ],
      bottleneckRule:
        "Store both Unreal Engine and your projects on a local NVMe SSD with at least 80 GB of free headroom for DDC and packaging.",
    },
    verificationTaskTitle: "Configure Clean Unreal `.gitignore` + Naming Conventions",
    verificationTaskInstructions:
      "Add a proper Unreal `.gitignore` and `.gitattributes` to your UE 5.8 project root and verify clean `Content/` prefix folders without Intermediate/Saved tracked.",
    verificationRubric:
      "Demonstrates clean Unreal Git hygiene, clear understanding of Redirectors, DDC, and NVMe binary serialization.",
    conceptQuestions: [
      "What breaks if you move or rename a `.uasset` file inside Windows Explorer instead of Unreal's Content Drawer?",
      "Why must Intermediate/, Saved/, and DerivedDataCache/ always be excluded from Git?",
      "Why is storing a live Unreal project inside OneDrive dangerous for asset integrity and performance?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/*.umap"],
      description: "Verifies valid UE 5.8 project with clean saved level map.",
    },
  },
  {
    id: "S1-03",
    stageId: "S1",
    track: "technical",
    order: 3,
    chapterLabel: "Basics Ch. 3",
    title: "Ground-Up World Assembly, Actors, GameFramework & AI Level Workflows",
    pillar: "Foundations (Chapter 3 of 3)",
    summary:
      "Complete the full UE 5.8 ground-up starter course — mastering Actors, Components, GameMode, PlayerController, Pawn, Landscapes, Foliage, and seeing how AI/MCP assists world assembly.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Core Craft",
        title: "Unreal Engine 5 Beginner Tutorial 2026 — UE 5.8 Starter Course",
        creator: "Unreal Sensei",
        youtubeVideoId: "e83pKSlfGR0",
        startSec: 0,
        endSec: null,
        whyItMatters: "Comprehensive ground-up UE 5.8 walkthrough taking you from empty level to a complete, playable world.",
      },
      {
        id: "ai",
        kind: "ai",
        label: "2. AI-Era",
        title: "Build a Playable Unreal Engine 5 Level with AI (MCP + Claude Code)",
        creator: "AI + UE5 MCP Workflow",
        youtubeVideoId: "Pwqujpu4548",
        startSec: 0,
        endSec: null,
        whyItMatters: "Demonstrates real AI-assisted level blockout via MCP — and exposes exactly where human art direction and gameplay judgment must take over.",
      },
    ],
    masteryGuide: [
      {
        heading: "Unreal's Gameplay Framework Is a Clean Separation of Concerns",
        prose: [
          "Every Unreal Engine game sits on a disciplined architectural skeleton called the Gameplay Framework. Beginners often dump input handling, match rules, health stats, and camera logic all inside one giant Character Blueprint — which collapses the moment you add a vehicle, a respawn screen, or multiplayer.",
          "Instead, think in strict roles: the GameMode is the referee holding match rules and spawn logic (and in multiplayer, it exists only on the server). The PlayerController is the player's mind/will — it receives keyboard/gamepad input and persists even when a character dies. The Pawn or Character is merely the physical body currently possessed by that PlayerController. Mastering this triad early makes every future system — vehicles, menus, AI possession, and networking — fall into place effortlessly.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Initial scene dressing passes, foliage scatter suggestions, and repetitive actor placement via MCP.",
      humanMustOwn: "Gameplay Framework class boundaries (GameMode vs. PlayerController vs. Pawn), player sightlines, and verifying instanced draw calls.",
      auditChecklist: [
        "Confirm repeated rocks/trees use Instanced Static Meshes / Foliage rather than 5,000 separate Actors.",
        "Confirm static environment actors have `Start with Tick Enabled` turned OFF.",
        "Verify match rules live in GameMode, input in PlayerController/Enhanced Input, and physical state in Pawn.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "System RAM & Instanced Draw Calls",
      title: "Why Instanced Meshes Crush Individual Actors on Both CPU and GPU",
      explanation:
        "Every standalone Actor consumes RAM, object-table entries, and individual CPU draw-call overhead. Instanced Foliage packs thousands of transforms into one GPU buffer rendered in a single draw call.",
      keyMechanics: [
        "5,000 separate tree Actors = massive CPU draw-call bottleneck; 1 Foliage Instanced Static Mesh = ~1 draw call.",
        "Actor Components compose behavior cleanly without deep brittle class hierarchies.",
        "Disable `Event Tick` on every actor that doesn't genuinely need 60Hz per-frame updates.",
      ],
      bottleneckRule:
        "Never place hundreds of identical decorative props as individual Actors — merge or instance them.",
    },
    verificationTaskTitle: "Build & Play-Test a Complete Playable Starter Environment",
    verificationTaskInstructions:
      "Assemble a lit playable UE 5.8 starter world with Landscape/meshes, proper PlayerStart, and clean GameMode setup. Play-In-Editor and upload a screenshot.",
    verificationRubric:
      "Screenshot shows a coherent playable UE 5.8 world. Answers accurately explain GameMode vs. PlayerController vs. Pawn and GPU instancing.",
    conceptQuestions: [
      "What is the exact responsibility split between GameMode, PlayerController, and Pawn?",
      "Why is Instanced Foliage dramatically faster on CPU/GPU hardware than 5,000 individual tree Actors?",
      "When using AI/MCP to draft a level layout, why must you still audit Actor Tick flags and instancing?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/*.umap"],
      description: "Verifies updated playable .umap inside your UE 5.8 project.",
    },
  },
  {
    id: "S1-04",
    stageId: "S1",
    track: "technical",
    order: 4,
    chapterLabel: "Gameplay 1",
    title: "Blueprints Complete Mastery & Event-Driven Gameplay Architecture",
    pillar: "Gameplay Programming",
    summary:
      "Master Unreal Blueprints cleanly: data types, Structs, Enums, Functions vs. Macros, Blueprint Interfaces, Event Dispatchers, Timelines, Enhanced Input, and avoiding memory-bloating Cast chains.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Core Craft",
        title: "Learn Blueprints for Unreal Engine 5 in ONE VIDEO — Complete Mastery",
        creator: "Cobra Code",
        youtubeVideoId: "dB-pS8PHALY",
        startSec: 0,
        endSec: null,
        whyItMatters: "Teaches disciplined, production-grade Blueprint architecture without beginner spaghetti habits.",
      },
    ],
    masteryGuide: [
      {
        heading: "Event-Driven Thinking vs. Amateur Tick Spaghetti",
        prose: [
          "The dividing line between an amateur Unreal project and a studio-grade one is how state changes propagate. Amateurs check conditions inside `Event Tick` sixty times per second ('Is the door near? Is health below zero? Is the quest done?'). Professionals wire Event-Driven systems: nothing executes until an input fires, an overlap triggers, or an Event Dispatcher broadcasts a change.",
          "Equally critical is avoiding hard Cast chains (`Cast To BP_BossCharacter`, `Cast To BP_InventoryManager`). In Unreal Engine, a hard Cast inside Blueprint A creates a hard disk dependency on Blueprint B and every texture, sound, and mesh Blueprint B references. Opening a tiny UI widget with three careless Casts can accidentally force hundreds of megabytes of assets into RAM at startup. Blueprint Interfaces and lightweight C++ base classes sever these dependencies completely.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Drafting Blueprint logic plans, naming Enhanced Input Actions, and translating state diagrams into clean node flows.",
      humanMustOwn: "Eliminating hard Cast memory chains, enforcing Event-Driven architecture over Tick polling, and knowing when logic belongs in C++.",
      auditChecklist: [
        "Open Reference Viewer (`Alt+Shift+R`) on your Player Blueprint — confirm it isn't pulling entire enemy/level packs into RAM.",
        "Verify interactive objects communicate via Blueprint Interfaces (`BPI_*`), not hard Casts.",
        "Replace polling `Event Tick` checks with Timers, Overlap Events, or Event Dispatchers.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "CPU — Kismet VM & Asset Memory Graph",
      title: "How Blueprint Bytecode Executes & Why Hard Casts Blow Up RAM",
      explanation:
        "Blueprints compile to Kismet VM bytecode interpreted on the CPU Game Thread. While event-driven Blueprints are super fast, hard Cast references eagerly pull referenced asset trees into RAM.",
      keyMechanics: [
        "Kismet VM adds small per-node dispatch overhead — fine for gameplay events, slow for 10,000-element per-frame loops.",
        "Hard `Cast To BP_*` creates hard package references loaded synchronously into RAM.",
        "Blueprint Interfaces decouple sender and receiver with near-zero memory coupling.",
      ],
      bottleneckRule:
        "Inspect the Reference Viewer (`Alt+Shift+R`) regularly — if your Character Blueprint references 800 MB of assets, replace hard Casts with Interfaces.",
    },
    verificationTaskTitle: "Build an Interface-Driven Interactive System (`BP_*`)",
    verificationTaskInstructions:
      "Create a Blueprint Interface (`BPI_Interact`) and at least 2 interactive Blueprint Actors (`BP_Door`, `BP_Pickup`) driven by Enhanced Input with zero hard casting and zero Tick polling.",
    verificationRubric:
      "Screenshot of Blueprint Graph + Interface implementation + PIE test. Student explains hard Cast memory bloat and Event-Driven vs. Tick architecture.",
    conceptQuestions: [
      "What hidden RAM and load-time disaster happens when Blueprint A hard-casts to heavy Blueprint B?",
      "When should you choose an Event Dispatcher versus a Blueprint Interface?",
      "Why is Blueprint VM overhead harmless on player button presses but dangerous inside a 5,000-iteration Tick loop?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/BP_*.uasset"],
      description: "Verifies custom BP_*.uasset created inside your UE 5.8 project.",
    },
  },
  {
    id: "S1-05",
    stageId: "S1",
    track: "technical",
    order: 5,
    chapterLabel: "Gameplay 2",
    title: "Unreal C++, CPU Cache Hardware (Data-Oriented Design) & Auditing AI C++",
    pillar: "Gameplay C++ & Silicon",
    summary:
      "Bridge from Blueprints to native Unreal C++, study Mike Acton's legendary hardware/CPU-cache lecture, and learn how to direct and audit AI-generated UE 5.8 C++ so AI never ships memory leaks or crashes.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Core Craft",
        title: "From Blueprints to C++ in Unreal Engine — Complete Bridge",
        creator: "Unreal C++ Fundamentals",
        youtubeVideoId: "4AdGIPV1Yw4",
        startSec: 0,
        endSec: null,
        whyItMatters: "Teaches `UCLASS`, `UPROPERTY`, `UFUNCTION`, `TObjectPtr`, and the studio-standard C++ Base -> Blueprint Child pattern.",
      },
      {
        id: "hardware",
        kind: "hardware",
        label: "2. Hardware",
        title: "CppCon: Mike Acton — Data-Oriented Design and C++",
        creator: "CppCon / Mike Acton (Insomniac Games)",
        youtubeVideoId: "rX0ItVEVjHc",
        startSec: 0,
        endSec: null,
        whyItMatters: "The single most influential hardware-first lecture in game programming: why CPU cache lines (64 bytes) and data layout matter more than OOP abstractions.",
      },
      {
        id: "ai",
        kind: "ai",
        label: "3. AI-Era",
        title: "AI + Unreal Engine 5.8 MCP — Generating & Reviewing Game Code",
        creator: "UE 5.8 AI Workflow",
        youtubeVideoId: "Esklxvhq93I",
        startSec: 0,
        endSec: null,
        whyItMatters: "Shows modern AI code generation inside UE 5.8 so you practice reviewing AI C++ like a Senior Lead instead of blindly copy-pasting.",
      },
    ],
    masteryGuide: [
      {
        heading: "Why Hardware-Literate C++ Engineers Will Outperform Pure AI Coders",
        prose: [
          "By 2028, AI models will write syntactically valid Unreal C++ in seconds. Yet AI consistently makes the exact same catastrophic mistakes unless an informed engineer catches them: forgetting `UPROPERTY()` on a `UObject*` pointer (causing random Garbage Collection crashes twenty minutes into playtesting), scattering heap pointers across RAM instead of packing data contiguously in `TArray<FStruct>`, or calling `UGameplayStatics::GetAllActorsOfClass` inside `Tick()`.",
          "As Mike Acton demonstrates, software does not run on abstract UML diagrams — it runs on physical silicon where fetching a byte from L1 cache costs ~1 nanosecond while a main RAM cache miss stalls the CPU for ~100 nanoseconds. When you design clean C++ data layouts (`USTRUCT` arrays, `TObjectPtr` with `UPROPERTY()`, zero unnecessary allocations per frame), you can safely let AI draft boilerplate methods while you enforce architectural and hardware correctness.",
        ],
        calloutLabel: "The Golden Solo-Dev Hybrid Pattern",
        calloutBody:
          "Put data structures, math, interfaces, and performance-critical systems in C++ base classes. Expose clean `UPROPERTY(EditDefaultsOnly)` knobs and `BlueprintImplementableEvent` hooks so child Blueprints handle VFX, SFX, and designer iteration.",
      },
    ],
    aiProtocol: {
      aiAutomates: "Scaffolding `.h`/`.cpp` Unreal class boilerplate, `UPROPERTY` macros, header includes, and unit test skeletons.",
      humanMustOwn: "Memory/GC safety (`UPROPERTY` on all `UObject` refs, `IsValid()` checks), contiguous data layout, header include hygiene, and zero per-frame allocations.",
      auditChecklist: [
        "Every `UObject*` or `TObjectPtr<T>` member variable MUST carry `UPROPERTY()`.",
        "Check every AI-generated `Tick()` for `GetAllActorsOfClass`, `FindObject`, or heap allocations.",
        "Use `IsValid(Ptr)` (not just `Ptr != nullptr`) to guard against `PendingKill` Unreal objects.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "CPU — 64-Byte Cache Lines, Stack vs. Heap & Memory Latency",
      title: "Data-Oriented Design: Why Data Layout Beats Clever OOP Inheritance",
      explanation:
        "Modern CPUs spend most of their time waiting for RAM. Packing hot fields contiguously in `TArray<FStruct>` lets the hardware prefetcher stream 64-byte cache lines into L1 cache (~1ns) instead of stalling on random pointer chases (~100ns).",
      keyMechanics: [
        "L1 Cache hit ≈ 1ns; L2 ≈ 4ns; L3 ≈ 15ns; Main RAM miss ≈ 100ns (100× slower!).",
        "Stack allocation (`FVector`, local structs) is essentially free; Heap `NewObject` invokes allocator + GC tracking.",
        "Always check `IsValid(Object)` in Unreal C++ because GC marks destroyed objects before freeing RAM.",
      ],
      bottleneckRule:
        "Look at your data transformations first: if you process 1,000 entities every frame, pack their active numbers into a flat contiguous `TArray`.",
    },
    verificationTaskTitle: "Write & Audit a C++ Base Actor Exposed to Blueprints",
    verificationTaskInstructions:
      "Create a UE 5.8 C++ Actor class with `UPROPERTY(EditAnywhere, BlueprintReadWrite)` fields, a `UFUNCTION(BlueprintCallable)` method, and a `TArray<FStruct>` data container. Compile cleanly and derive a child `BP_*`.",
    verificationRubric:
      "Screenshot of C++ `.h`/`.cpp` + compiled child Blueprint. Answers demonstrate GC pointer safety, CPU cache line intuition, and AI C++ audit discipline.",
    conceptQuestions: [
      "What happens at runtime if an AI writes a `TObjectPtr<UStaticMeshComponent>` member WITHOUT `UPROPERTY()`?",
      "Why does Mike Acton emphasize 64-byte CPU cache lines and contiguous data over deep object-oriented pointer hierarchies?",
      "Why must you use `IsValid(Ptr)` instead of only `if (Ptr != nullptr)` on Unreal `UObject` pointers?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Source/**/*.h", "Source/**/*.cpp"],
      description: "Verifies C++ Source/*.h and *.cpp files created in your UE 5.8 project.",
    },
  },
];
