import type { LearningModule } from "@/types/domain";

export const STAGE2_ENGINE_SOURCE_MODULES: LearningModule[] = [
  {
    id: "S2-01",
    stageId: "S2",
    track: "technical",
    order: 201,
    chapterLabel: "Source Ch. 1",
    title: "Cloning & Compiling Unreal Engine 5.8 From GitHub C++ Source",
    pillar: "Engine Source Build",
    summary:
      "Link Epic + GitHub, clone the official Unreal Engine source tree, tune `BuildConfiguration.xml` for your exact CPU cores and RAM, and master Unreal Build Tool (UBT) and Unreal Header Tool (UHT).",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Source Build",
        title: "How to Download and Build Unreal Engine 5 from Source",
        creator: "UE5 Source Compilation",
        youtubeVideoId: "_7TQynJ_TrQ",
        startSec: 0,
        endSec: null,
        whyItMatters: "Step-by-step walkthrough from Epic-GitHub linking through `Setup.bat`, `GenerateProjectFiles`, and Visual Studio compilation.",
      },
      {
        id: "hardware",
        kind: "hardware",
        label: "2. Build Hardware",
        title: "Building Unreal Engine from Source Faster and Smarter",
        creator: "Build Hardware Optimization",
        youtubeVideoId: "oudJToczmEk",
        startSec: 0,
        endSec: null,
        whyItMatters: "Explains CPU core saturation, RAM-per-compiler-action tuning, and NVMe throughput so your PC compiles cleanly without thrashing.",
      },
    ],
    masteryGuide: [
      {
        heading: "Mastering the Build Toolchain Behind 30 Million Lines of C++",
        prose: [
          "Opening Unreal Engine's raw GitHub source code removes the last glass ceiling in game development. Suddenly, there is no undocumented black box: you can step inside `CharacterMovementComponent.cpp`, inspect exactly how Lumen traces rays, or build headless Linux dedicated servers that the Epic Launcher binary doesn't even ship with.",
          "Compiling the engine cleanly requires respecting your PC's physical hardware limits. Unreal Build Tool (UBT) spawns parallel MSVC `cl.exe` compiler workers across logical CPU cores, with each worker demanding ~1.5–2.5 GB of RAM. On a 16-thread machine with 16 GB RAM, blindly letting UBT launch 16 workers forces Windows into SSD pagefile thrashing, turning a 45-minute build into a 4-hour freeze. Tuning `MemoryPerActionBytes` and `MaxParallelActions` in `BuildConfiguration.xml` turns source compilation into a smooth, predictable workflow.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Generating `BuildConfiguration.xml` tuned to your hardware specs and searching Unreal's massive source tree to locate exact engine classes.",
      humanMustOwn: "Understanding UBT `.Build.cs` vs. `.Target.cs` files, reading linker errors, and keeping custom engine edits cleanly isolated.",
      auditChecklist: [
        "Reserve 200+ GB of fast local NVMe SSD space for full source + `.pdb` debug symbols.",
        "Tune `BuildConfiguration.xml` to match your exact physical RAM / CPU core ratio.",
        "Understand the boundary between `Engine/Source/Runtime`, `Editor`, and `Developer`.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "Multi-Core CPU, RAM-Per-Worker & NVMe I/O",
      title: "Compiler Parallelism, Unity Builds & Preventing Pagefile Thrashing",
      explanation:
        "Parallel C++ compilation saturates CPU cores, RAM, and NVMe simultaneously; balancing worker count against physical RAM prevents catastrophic SSD swap slowdowns.",
      keyMechanics: [
        "Each parallel MSVC C++ worker consumes ~1.5–2.5 GB RAM.",
        "Unity Builds batch multiple `.cpp` files together to minimize redundant header parsing.",
        "Unreal Header Tool (UHT) parses `UCLASS`/`UPROPERTY` macros before C++ compilation begins.",
      ],
      bottleneckRule:
        "If Windows freezes during a source compile, lower `MaxParallelActions` in `BuildConfiguration.xml` until RAM stays below 85%.",
    },
    verificationTaskTitle: "Configure Source Build Environment & Engine Module Map",
    verificationTaskInstructions:
      "Confirm Epic-GitHub access, author a hardware-tuned `BuildConfiguration.xml` for your PC's exact CPU/RAM specs, and explain the roles of UBT, UHT, and `Engine/Source/Runtime` vs. `Editor`.",
    verificationRubric:
      "Accurate `BuildConfiguration.xml` hardware tuning plus clear mastery of UBT/UHT and Unreal's source tree layout.",
    conceptQuestions: [
      "What are the distinct responsibilities of Unreal Build Tool (UBT) and Unreal Header Tool (UHT)?",
      "Why can spawning 16 parallel compiler workers on a 16 GB RAM PC slow down compilation by 3–5×?",
      "What belongs in `Engine/Source/Runtime` versus `Engine/Source/Editor`?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Engine Source Build Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S2-02",
    stageId: "S2",
    track: "technical",
    order: 202,
    chapterLabel: "Source Ch. 2",
    title: "Core Engine Internals: `UObject`, Reflection, Memory Allocators & GC",
    pillar: "Engine Core C++",
    summary:
      "Master Unreal's actual C++ object model: UHT `.generated.h` reflection metadata, Mark-and-Sweep Garbage Collection, smart pointer families, and 64-byte cache-aligned custom allocators (`FMallocBinned2`).",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Engine Core",
        title: "UE5 C++ Fundamentals: Reflection & Garbage Collection",
        creator: "UE5 Engine Internals",
        youtubeVideoId: "eP3DFpsWABc",
        startSec: 0,
        endSec: null,
        whyItMatters: "Demystifies how Unreal layers runtime reflection and garbage collection on top of standard C++.",
      },
      {
        id: "pointers",
        kind: "hardware",
        label: "2. Memory & Pointers",
        title: "Unreal Pointers — Garbage Collection, Smart Pointers & Soft References",
        creator: "Unreal Memory Architecture",
        youtubeVideoId: "BV7Umaoe7c0",
        startSec: 0,
        endSec: null,
        whyItMatters: "Clarifies `TObjectPtr`, `TWeakObjectPtr`, `TSharedPtr`, `TUniquePtr`, and `TSoftObjectPtr` so you never leak RAM or hit dangling pointer crashes.",
      },
    ],
    masteryGuide: [
      {
        heading: "How Unreal Engineers Memory Faster Than the Operating System",
        prose: [
          "Standard C++ has no built-in runtime reflection and no garbage collector, while OS `malloc` calls are far too slow for real-time 60 FPS games. Unreal solves both by running Unreal Header Tool (UHT) to generate C++ metadata (`UClass`, `FProperty`) describing every reflected class and field, and by overriding global `new`/`delete` with custom binned pool allocators (`FMallocBinned2` / `Mimalloc`).",
          "Because binned allocators pre-slice memory pages aligned to 64-byte CPU cache lines, allocating small runtime objects avoids OS kernel syscalls and keeps fragmentation low. Meanwhile, Unreal's parallel Mark-and-Sweep Garbage Collector walks from root-set objects through every `UPROPERTY()` reference every ~60 seconds. Keeping high-count game entities (like bullets, particles, or grid tiles) as lightweight `USTRUCT` arrays instead of thousands of individual `UObject` allocations eliminates GC frame hitches completely.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Explaining complex engine source classes and generating `TSharedPtr` / `TSoftObjectPtr` async loading boilerplate.",
      humanMustOwn: "Choosing `UObject` vs. `USTRUCT` vs. plain C++ types, preventing circular `TSharedPtr` memory leaks, and auditing GC pause times in Unreal Insights.",
      auditChecklist: [
        "Never store `TSharedPtr` to a `UObject` (use `TObjectPtr` + `UPROPERTY` or `TWeakObjectPtr`).",
        "Use `TSoftObjectPtr` + `FStreamableManager` for heavy optional assets so they don't bloat startup RAM.",
        "Avoid spawning hundreds of transient `UObject`s per second — pool Actors or use `USTRUCT`s.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "Custom Memory Allocators (`FMallocBinned2`) & GC Root Traversal",
      title: "Cache-Aligned Pool Allocators vs. GC Mark-and-Sweep Frame Pauses",
      explanation:
        "Binned allocators eliminate OS malloc overhead and align pools to 64-byte cache lines, while GC traversal cost scales directly with the total number of live `UObject` instances.",
      keyMechanics: [
        "`UObject`s live under Unreal GC; plain C++ objects live under `TUniquePtr` / `TSharedPtr`.",
        "GC Clustering merges static sub-objects into one GC token for faster sweeps.",
        "FName stores strings in a global case-insensitive hash table so comparisons are a single integer compare.",
      ],
      bottleneckRule:
        "Keep live `UObject` counts lean — if GC sweep times exceed 2ms, audit transient `UObject` allocations and enable GC clustering.",
    },
    verificationTaskTitle: "Trace `.generated.h` Reflection & Pointer Ownership Architecture",
    verificationTaskInstructions:
      "Inspect a compiled `.generated.h` in your UE 5.8 C++ project (or write a C++ design demonstrating `TObjectPtr`, `TWeakObjectPtr`, `TSoftObjectPtr`, and `TUniquePtr` with exact ownership rules).",
    verificationRubric:
      "Clear technical mastery of UHT reflection, pointer family rules (`UObject` vs non-`UObject`), and GC memory hygiene.",
    conceptQuestions: [
      "Why must you NEVER wrap a `UObject` inside a `TSharedPtr`, and what pointer types should you use instead?",
      "How does `FMallocBinned2` outperform standard OS `malloc` for real-time games?",
      "Why is comparing two `FName` values dramatically faster on CPU hardware than comparing two `FString` values?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Engine Core Internals Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S2-03",
    stageId: "S2",
    track: "technical",
    order: 203,
    chapterLabel: "Source Ch. 3",
    title: "Multithreading, TaskGraph (`UE::Tasks`), Lock-Free Queues & Subsystems",
    pillar: "Concurrency & Silicon",
    summary:
      "Scale across 8–24+ CPU cores safely: TaskGraph / `UE::Tasks::Launch`, `FRunnable`, MESI CPU cache coherence, eliminating False Sharing, and clean Game-Thread synchronization.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Unreal Fest",
        title: "How to Benefit from Multithreading in Your Unreal Engine Projects",
        creator: "Unreal Fest Official",
        youtubeVideoId: "XJMyNM8xmS0",
        startSec: 0,
        endSec: null,
        whyItMatters: "Official Unreal Fest engineering session on modern `UE::Tasks`, parallel loops (`ParallelFor`), and avoiding common threading crashes.",
      },
      {
        id: "async",
        kind: "hardware",
        label: "2. Async Systems",
        title: "Async Code in Unreal Engine: Multithreading, Runnables & Promises",
        creator: "Indie To Indie",
        youtubeVideoId: "UyloKYQpYFM",
        startSec: 0,
        endSec: null,
        whyItMatters: "Practical deep-dive into `FRunnable`, lock-free queues, and safely handing computed data back to the Game Thread.",
      },
    ],
    masteryGuide: [
      {
        heading: "Concurrency on Physical Multi-Core Silicon",
        prose: [
          "Writing multithreaded C++ without understanding CPU cache hardware is a recipe for Heisenbugs and worse performance than single-threaded code. Every core on your CPU holds private L1 and L2 caches synced via hardware coherence (MESI). If Core 1 and Core 2 rapidly modify two unrelated integers sitting side-by-side inside the same 64-byte cache line ('False Sharing'), the hardware constantly bounces ownership of that cache line across cores, stalling both threads.",
          "Inside Unreal Engine, obey one iron law: `UObject` spawning, Actor transforms, and Scene mutations belong strictly to the Game Thread. Offload pure data workloads — procedural terrain noise, pathfinding graphs, compression, AI utility scoring — onto `UE::Tasks` worker threads, then pass immutable results back to the Game Thread via lock-free `TQueue<T, EQueueMode::Mpsc>` or `AsyncTask(ENamedThreads::GameThread, ...)`.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Scaffolding `UWorldSubsystem` headers and parallel `ParallelFor` math loops.",
      humanMustOwn: "Strict thread-safety audits (zero `UObject` mutation off Game Thread), weak-pointer capture safety inside async lambdas, and checking task granularity in Unreal Insights.",
      auditChecklist: [
        "Every async lambda touching a `UObject` MUST capture `TWeakObjectPtr` and verify `IsValid()` back on GameThread.",
        "Zero `SpawnActor`, `NewObject`, or UMG mutations inside worker threads.",
        "Profile with Unreal Insights Thread view to confirm workers aren't blocked on mutexes.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "Multi-Core MESI Cache Coherence & Lock-Free Queues",
      title: "False Sharing, Mutex Contention & Safe Game-Thread Marshaling",
      explanation:
        "Two cores mutating adjacent fields on the same 64-byte cache line trigger constant cache invalidations; lock-free MPSC queues avoid OS mutex stalls.",
      keyMechanics: [
        "Game Thread exclusively owns World, Actors, and UObjects.",
        "`UE::Tasks::Launch` schedules lightweight jobs across Unreal's worker thread pool.",
        "Pad per-thread accumulators to 64 bytes (`alignas(64)`) to prevent False Sharing.",
      ],
      bottleneckRule:
        "Only multithread chunks larger than ~0.1ms of pure computation; tiny tasks waste more time scheduling than computing.",
    },
    verificationTaskTitle: "Architect a Safe Async `UWorldSubsystem` Worker Pipeline",
    verificationTaskInstructions:
      "Design or write a `UWorldSubsystem` using `UE::Tasks::Launch` that computes procedural data off-thread and safely marshals results back to the Game Thread with `TWeakObjectPtr` lifetime guards.",
    verificationRubric:
      "Thread-safe architecture respecting Game Thread ownership, weak-pointer async safety, and cache-line coherence.",
    conceptQuestions: [
      "Why does capturing raw `this` inside an async worker lambda returning to the Game Thread cause crashes during level transitions?",
      "Explain 'False Sharing' on a 64-byte CPU cache line and how `alignas(64)` eliminates it.",
      "What workloads are safe to run inside `UE::Tasks` worker threads versus strictly bound to the Game Thread?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Concurrency & Subsystem Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S2-04",
    stageId: "S2",
    track: "technical",
    order: 204,
    chapterLabel: "Source Ch. 4",
    title: "Custom Editor Tooling, Native Slate UI & Custom Unreal MCP AI Tools",
    pillar: "Engine Tooling & AI Extensibility",
    summary:
      "Build your own studio tools inside UE 5.8: Editor-only C++ plugins, native Slate UI windows, AND custom MCP tools so AI agents execute your exact studio validation and authoring pipelines.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Slate UI",
        title: "Unreal Engine 5 Slate Episode 1 — Building Custom Editor Windows",
        creator: "UE5 Slate Engineering",
        youtubeVideoId: "w7GpKcmxNlo",
        startSec: 0,
        endSec: null,
        whyItMatters: "Teaches Unreal's native C++ Slate UI framework used to build the Unreal Editor itself.",
      },
      {
        id: "ai",
        kind: "ai",
        label: "2. Custom AI Tools",
        title: "How to Add Custom Tools to the Unreal MCP",
        creator: "Unreal MCP Engineering",
        youtubeVideoId: "X-u0Ry3JQh4",
        startSec: 0,
        endSec: null,
        whyItMatters: "Teaches the ultimate 2026–2029 leverage skill: writing your own custom MCP tools inside UE 5.8 so AI agents obey YOUR studio's exact rules and constraints.",
      },
    ],
    masteryGuide: [
      {
        heading: "Why Custom Editor & MCP Tooling Multiplies a Solo Developer 10×",
        prose: [
          "Average developers manually repeat tedious editor tasks five hundred times. Senior engine engineers build a custom Slate Editor tool or custom Unreal MCP endpoint once, and automate that work forever. Because Unreal separates `Editor` modules from `Runtime` modules in `.uplugin` and `.Build.cs`, you can build rich validation dashboards, batch asset auditors, and custom MCP tools that make your daily workflow effortless while shipping zero bytes of editor bloat inside your players' packaged game.",
          "Writing custom MCP tools is the highest-leverage bridge between Engine Programming and AI Direction: instead of hoping an AI guesses your folder conventions or material parameters, you expose a typed, deterministic C++/Python Editor tool (e.g., `AuditLevelVramAndCollisions`) that the AI can invoke and verify cleanly.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Drafting declarative Slate `SNew(...)` layouts and boilerplate plugin `.Build.cs` module definitions.",
      humanMustOwn: "Clean `Editor` vs. `Runtime` module isolation, Undo/Redo `FScopedTransaction` support, and sandboxing custom MCP tool permissions.",
      auditChecklist: [
        "Set plugin module Type to `Editor` so zero Slate editor tooling leaks into Shipping `.exe` builds.",
        "Wrap every Editor scene mutation in `FScopedTransaction` so `Ctrl+Z` Undo works cleanly.",
        "Validate inputs strictly inside any custom MCP tool exposed to AI agents.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "Modular Binary Isolation & GPU-Batched Slate UI",
      title: "Why Editor Modules Never Enter Packaged Runtime Binaries",
      explanation:
        "Unreal's module loader strips `Editor` modules completely during Shipping builds, keeping runtime executable size and memory minimal.",
      keyMechanics: [
        "Slate renders UI directly into GPU vertex batches — UMG sits on top of Slate.",
        "`.uplugin` controls whether a module loads in `Runtime`, `Editor`, or `UncookedOnly`.",
        "Custom MCP tools turn fuzzy natural-language AI prompts into deterministic C++ editor operations.",
      ],
      bottleneckRule:
        "Build custom features as a Plugin first — only modify Engine source files when no plugin/subsystem extension point exists.",
    },
    verificationTaskTitle: "Build a Custom Slate Editor Window or Custom MCP Tool Spec",
    verificationTaskInstructions:
      "Create an Editor Plugin window in Slate (or design + implement a custom UE 5.8 Editor/MCP validation tool) that inspects selected Actors in the active level with `FScopedTransaction` support.",
    verificationRubric:
      "Working Slate/Editor tool screenshot or clean C++ `.uplugin`/`.Build.cs`/Slate code showing Editor-only isolation and MCP safety.",
    conceptQuestions: [
      "Why must custom Slate/MCP tooling live in an `Editor` module rather than a `Runtime` module?",
      "Why is wrapping editor mutations in `FScopedTransaction` essential?",
      "How does building custom Unreal MCP tools make AI agents dramatically safer and more accurate on your project?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Custom Editor & MCP Tooling Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S2-05",
    stageId: "S2",
    track: "technical",
    order: 205,
    chapterLabel: "Source Ch. 5",
    title: "Rendering Internals: RHI, Render Dependency Graph (RDG) & Custom HLSL",
    pillar: "Graphics & Shaders",
    summary:
      "Master Unreal's C++ graphics pipeline from the silicon up: `.usf`/`.ush` HLSL shaders, `FGlobalShader`, GPU Compute Shader dispatch via RDG, custom pixel passes, and `FSceneViewExtensionBase`.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Compute & RDG (2h13m)",
        title: "Understanding C++ Compute Shader Dispatch and RDG in Unreal Engine",
        creator: "Ghislain Girardot",
        youtubeVideoId: "NxIaXLoLp5I",
        startSec: 0,
        endSec: null,
        whyItMatters: "One of the finest technical rendering tutorials on the internet: complete C++ + HLSL + RDG + `FSceneViewExtensionBase` masterclass.",
      },
      {
        id: "pixel",
        kind: "hardware",
        label: "2. Custom Pixel Shader",
        title: "Create a Custom Pixel Shader — Unreal Engine 5 C++ & RDG Tutorial",
        creator: "UE5 Graphics Programming",
        youtubeVideoId: "arPFxTrOkog",
        startSec: 0,
        endSec: null,
        whyItMatters: "Shows how custom post-process and pixel shaders bind into UE5's RDG pipeline cleanly.",
      },
    ],
    masteryGuide: [
      {
        heading: "How Modern DX12/Vulkan GPUs Execute Your Custom RDG Passes",
        prose: [
          "Writing a Material Graph makes you a user of Unreal's renderer; writing RDG C++ and `.usf` HLSL makes you an author of the renderer. Unreal's Rendering Hardware Interface (RHI) abstracts DirectX 12, Vulkan, and Metal behind a unified C++ layer, while the Render Dependency Graph (RDG) records every GPU pass into a directed acyclic graph each frame.",
          "Before submitting a single draw call to the GPU, RDG analyzes every texture read and write across all passes, culls dead passes automatically, aliases temporary VRAM render targets so two passes reuse the exact same physical GPU memory, and inserts exact DX12/Vulkan memory barriers so the GPU never reads half-written pixels. Using `FSceneViewExtensionBase`, you can inject stylized outlines, custom volumetric passes, or GPU compute simulations directly into UE 5.8 without even forking the engine.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Drafting HLSL math formulas (SDFs, noise functions, matrix transforms) and C++ `SHADER_PARAMETER_STRUCT` boilerplate.",
      humanMustOwn: "GPU thread-group sizing (`[numthreads(8,8,1)]`), RDG resource lifetime/barrier correctness, RenderDoc frame capture debugging, and avoiding register spilling.",
      auditChecklist: [
        "Size Compute Shader `[numthreads]` to multiples of 32/64 matching NVIDIA warps / AMD wavefronts.",
        "Capture a frame in RenderDoc to verify your RDG pass outputs and GPU millisecond cost.",
        "Prefer `FSceneViewExtensionBase` plugin hooks before modifying `Engine/Shaders/` directly.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "DX12/Vulkan Command Lists, GPU Wavefronts & VRAM Aliasing",
      title: "Thread Groups, Resource Barriers & Transient Render Target Aliasing",
      explanation:
        "GPUs execute threads in lockstep 32/64-wide warps/wavefronts; RDG automates DX12/Vulkan synchronization barriers and overlaps non-conflicting VRAM allocations.",
      keyMechanics: [
        "`[numthreads(8,8,1)]` = 64 threads = 2 NVIDIA warps or 1 AMD wavefront (zero wasted lanes).",
        "RDG transient aliasing lets multiple sequential render targets share the exact same VRAM bytes.",
        "RenderDoc inspects every individual RDG pass, buffer, and HLSL instruction live on your GPU.",
      ],
      bottleneckRule:
        "Never guess why a custom shader is black or slow — take a RenderDoc capture and inspect the bound inputs and output texture directly.",
    },
    verificationTaskTitle: "Architect a Custom RDG Compute/Pixel Shader + `FSceneViewExtensionBase`",
    verificationTaskInstructions:
      "Build or write out a complete `FGlobalShader` + HLSL `.usf` + `FSceneViewExtensionBase` RDG pass design for UE 5.8, explaining thread-group sizing and RDG resource transitions.",
    verificationRubric:
      "Accurate `FGlobalShader`, `SHADER_PARAMETER_STRUCT`, RDG pass binding, and GPU wavefront/barrier reasoning.",
    conceptQuestions: [
      "What exact DX12/Vulkan GPU problems does Unreal's Render Dependency Graph (RDG) automate for you?",
      "Why must Compute Shader `[numthreads]` multiply to a multiple of 32 or 64 on real GPU hardware?",
      "How does `FSceneViewExtensionBase` let you add custom rendering passes inside a clean Plugin?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Rendering Pipeline & RDG Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S2-06",
    stageId: "S2",
    track: "technical",
    order: 206,
    chapterLabel: "Source Ch. 6",
    title: "Chaos Physics Internals, Large World Coordinates & Fork Maintenance",
    pillar: "Custom Engine Engineering",
    summary:
      "Understand Chaos fixed-timestep physics internals, 64-bit Large World Coordinates (LWC), and disciplined Git strategies for maintaining a custom Unreal Engine source fork across future Epic releases.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Chaos Internals",
        title: "Non-Destructive Workflows for Chaos Physics in UE5 (Unreal Fest)",
        creator: "Unreal Fest Official",
        youtubeVideoId: "t_jyTILDYo8",
        startSec: 0,
        endSec: null,
        whyItMatters: "Official Unreal Fest engineering walkthrough on Chaos physics simulation, stability, and production tuning.",
      },
    ],
    masteryGuide: [
      {
        heading: "Maintaining Your Own Engine Fork Without Drowning in Merge Conflicts",
        prose: [
          "The danger of modifying Unreal Engine's source code is not the day you write the patch — it is six months later when UE 5.9 ships with a game-changing Lumen or Animation upgrade and your custom edits clash across 40 engine files. Studios that survive custom engine maintenance enforce ruthless discipline: keep `upstream` mirroring Epic's exact release branch, isolate every custom engine change on clean feature commits wrapped in searchable comment markers (`// AXIS_ENGINE_PATCH_BEGIN`), and migrate anything possible into modular Plugins.",
          "On the simulation side, understanding Chaos Async Physics (fixed-timestep integration running off the render frame rate) and 64-bit Large World Coordinates (CPU `double` precision translated to camera-relative 32-bit `float` before GPU upload) ensures your physics and rendering remain rock-solid from tiny indoor rooms to 100 km open worlds.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Summarizing Epic upstream release diffs and flagging potential merge conflicts against your custom patch markers.",
      humanMustOwn: "Deciding when an engine patch is truly justified over a Plugin, resolving C++ upstream merges, and testing Chaos physics determinism.",
      auditChecklist: [
        "Every custom engine edit is clearly bracketed with a searchable marker comment and brief rationale.",
        "Enable Async Physics fixed timestep for physics-heavy games so 30 FPS vs. 144 FPS play identically.",
        "Keep a reproducible test map verifying all custom engine changes after every UE version rebase.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "Fixed-Timestep Physics & IEEE-754 64-Bit Precision",
      title: "Why Variable FPS Breaks Physics & Why UE5 Uses CPU Doubles + GPU Floats",
      explanation:
        "Variable delta-time destabilizes rigid-body solvers; fixed-timestep async physics stabilizes simulation, while 64-bit LWC doubles eliminate 32-bit float vertex jitter far from world origin.",
      keyMechanics: [
        "32-bit IEEE-754 floats lose millimeter precision past ~16–20 km from `(0,0,0)`.",
        "UE5 calculates world transforms in 64-bit `double` on CPU, then shifts coordinates relative to the camera before sending 32-bit `float`s to GPU shaders.",
        "Async Physics runs Chaos at a deterministic fixed step (e.g., 60Hz) independent of display refresh rate.",
      ],
      bottleneckRule:
        "Never modify core engine source files until you prove a Plugin or Subsystem cannot achieve the goal cleanly.",
    },
    verificationTaskTitle: "Publish Your Custom Engine Fork Charter & Chaos Stress Test",
    verificationTaskInstructions:
      "Document your exact Git upstream-merge workflow for a customized UE 5.8 fork and test Chaos async fixed-timestep physics stability across variable frame caps (`t.MaxFPS 30` vs `t.MaxFPS 120`).",
    verificationRubric:
      "Disciplined engine fork maintenance plan plus accurate Chaos fixed-timestep and 64-bit LWC hardware understanding.",
    conceptQuestions: [
      "Why do variable render frame rates break naive physics simulations without fixed-timestep async stepping?",
      "Why does Unreal Engine 5 store world coordinates in 64-bit `double` on the CPU yet still convert them to camera-relative 32-bit `float` for GPU shaders?",
      "What Git branching & code-marking habits keep a customized UE fork cleanly upgradeable to UE 5.9?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Engine Fork & Chaos Milestone — verified via In-App Technical Rubric.",
    },
  },
];
