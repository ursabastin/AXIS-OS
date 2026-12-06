import type { LearningModule } from "@/types/domain";

export const STAGE1_PRODUCTION_MODULES: LearningModule[] = [
  {
    id: "S1-06",
    stageId: "S1",
    track: "technical",
    order: 6,
    chapterLabel: "Worlds 1",
    title: "Level Design, Greyboxing, Player Metrics & Occlusion Hardware",
    pillar: "Level Design",
    summary:
      "Block out playable levels with real movement metrics, landmarks, sightline control, and hardware occlusion culling before spending a single hour on final 3D art.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Core Craft",
        title: "Level Design Tutorial For Beginners — UE5 Blockout & Flow",
        creator: "UE5 Level Design",
        youtubeVideoId: "nhNd7QG1joM",
        startSec: 0,
        endSec: null,
        whyItMatters: "Establishes modular grid snapping, spatial readability, and playable greyboxing.",
      },
    ],
    masteryGuide: [
      {
        heading: "Greyboxing Protects Your Sanity and Your Frame Rate",
        prose: [
          "Never decorate a room that isn't fun to walk through in flat grey blocks. Greyboxing locks down physical player metrics — exact jump height, corridor clearance for third-person cameras, cover height, and sightlines toward distant landmarks — while iteration takes minutes instead of weeks.",
          "Great level geometry is also your strongest GPU optimizer. Unreal Engine performs Frustum Culling (skipping everything outside the camera cone) and Hardware Occlusion Culling (skipping everything hidden behind solid walls). Building gentle S-curves, doorways, and vertical elevation shifts doesn't just make exploration mysterious — it slashes active draw calls in half.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Generating layout variations, encounter pacing tables, and quick blockout primitives via MCP.",
      humanMustOwn: "Playtesting physical feel (camera clipping, jump timing, landmark clarity) and verifying occlusion breaks.",
      auditChecklist: [
        "Walk every corridor in Play-In-Editor to check third-person camera collision.",
        "Run `FreezeRendering` in console to verify walls occlude hidden rooms.",
        "Confirm the player always sees a clear visual landmark without UI breadcrumbs.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "GPU — Frustum & Hardware Occlusion Culling",
      title: "How Smart Architectural Corners Directly Multiply FPS",
      explanation:
        "Solid sightline breaks allow Unreal's Hierarchical Z-Buffer (HZB) occlusion system to skip rendering rooms hidden behind walls.",
      keyMechanics: [
        "Frustum Culling drops actors outside the camera field of view.",
        "HZB Occlusion Culling drops geometry completely blocked by nearer solid surfaces.",
        "Modular snapped grids keep collision clean and allow seamless occlusion boundaries.",
      ],
      bottleneckRule:
        "Use `FreezeRendering` in the console and fly behind your camera to inspect what Unreal actually culled.",
    },
    verificationTaskTitle: "Greybox a 60-Second Playable Loop With Landmarks",
    verificationTaskInstructions:
      "Block out a 60-second playable level with start landmark, traversal/obstacle beat, occlusion sightline break, and goal area in UE 5.8.",
    verificationRubric:
      "Screenshot of playable greybox + top-down layout. Explains player metrics and occlusion culling.",
    conceptQuestions: [
      "Why must camera clearance and jump metrics be validated in greybox before making 3D art?",
      "How do architectural corners and doorways reduce GPU workload via Occlusion Culling?",
      "What does the `FreezeRendering` console command reveal?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/*.umap"],
      description: "Verifies updated greybox .umap in your UE 5.8 project.",
    },
  },
  {
    id: "S1-07",
    stageId: "S1",
    track: "technical",
    order: 7,
    chapterLabel: "Visuals 1",
    title: "Master Materials, PBR Shaders, Lumen Lighting & GPU Warps",
    pillar: "Materials & Lighting",
    summary:
      "Craft cinematic, performant lighting and surfaces: PBR metallic/roughness workflows, Master Materials & Material Instances, Exposure, SkyAtmosphere, and Hardware vs. Software Lumen.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Core Craft",
        title: "Lighting in Unreal Engine 5 for Beginners (William Faucher)",
        creator: "William Faucher",
        youtubeVideoId: "fSbBsXbjxPo",
        startSec: 0,
        endSec: null,
        whyItMatters: "Industry-favorite breakdown of exposure, bounce lighting, contrast, and clean Lumen setup.",
      },
    ],
    masteryGuide: [
      {
        heading: "Material Instances & Understanding Deferred Shading on the GPU",
        prose: [
          "In Unreal Engine's Deferred Renderer, visible surfaces first write BaseColor, Normal, Roughness, and Metallic into full-screen GPU textures called the G-Buffer. Lighting passes then read that G-Buffer across GPU warps (32 or 64 pixels executing identical instructions in lockstep). Every time you duplicate a full Material instead of creating a Material Instance, Unreal compiles brand-new shader permutations — bloating cooking times, memory, and player shader-compilation stutter.",
          "One well-engineered Master Material (`M_MasterPBR`) exposing scalar/vector/texture parameters can power 80% of an entire indie game through lightweight Material Instances (`MI_*`) with instant real-time tweaking and minimal GPU shader switching.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Generating tileable PBR texture maps, proposing color-grading palettes, and drafting HLSL custom node math.",
      humanMustOwn: "Lighting mood/contrast, verifying physically valid PBR albedo ranges (no pure 0.0 black or 1.0 white), and auditing Shader Complexity (`Alt+8`).",
      auditChecklist: [
        "Verify AI-generated textures are truly seamless and have valid Roughness/Normal channel orientations (DirectX vs. OpenGL green channel!).",
        "Inspect `Alt+8` (Shader Complexity) to eliminate red/white overdraw surfaces.",
        "Confirm all repeated surfaces share Material Instances from a clean Master Material.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "GPU — G-Buffer, Shader Warps & RT Cores",
      title: "Deferred Rendering, Shader Divergence & Software vs. Hardware Lumen",
      explanation:
        "Deferred lighting runs across 32/64-pixel GPU warps; heavy branching or translucent overdraw stalls warps, while Lumen chooses between Software Mesh Distance Fields and dedicated GPU RT Cores.",
      keyMechanics: [
        "Material Instances reuse the compiled Master Material shader permutation.",
        "DirectX Normal Maps invert the Green (Y) channel compared to OpenGL/Blender exports.",
        "Hardware Ray-Traced Lumen uses RTX RT cores for sharper reflections; Software Lumen runs on broader mid-range GPUs via SDFs.",
      ],
      bottleneckRule:
        "Check `Alt+8` (Shader Complexity) after every lighting/material pass — keep opaque scenes green.",
    },
    verificationTaskTitle: "Build `M_MasterPBR` + 2 Material Instances & Lit Scene",
    verificationTaskInstructions:
      "Build `M_MasterPBR` with exposed BaseColor/Roughness/Tiling params, create 2 `MI_*` instances, light your scene with Lumen, and submit Lit + Shader Complexity (`Alt+8`) screenshots.",
    verificationRubric:
      "Clean parameterized Master Material graph, motivated Lumen lighting, and healthy green Shader Complexity.",
    conceptQuestions: [
      "Why do Material Instances prevent shader permutation bloat compared to duplicating full Materials?",
      "What is the hardware difference between Software Lumen (SDFs) and Hardware Ray-Traced Lumen?",
      "Why do AI/Blender-generated Normal Maps sometimes look inside-out in Unreal Engine (DirectX vs. OpenGL Green channel)?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/M_*.uasset"],
      description: "Verifies Master Material (M_*.uasset) in your UE 5.8 project.",
    },
  },
  {
    id: "S1-08",
    stageId: "S1",
    track: "technical",
    order: 8,
    chapterLabel: "3D Pipeline",
    title: "3D Art, Blender → UE 5.8 Pipeline, Nanite VRAM & Fixing AI 3D Meshes",
    pillar: "3D Art & Nanite",
    summary:
      "Master clean 3D asset production from Blender to UE 5.8 — scale, pivots, UVs, ORM texture packing, simple collisions, Nanite meshlets, and how to retopologize/fix messy AI-generated 3D models.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Core Craft",
        title: "Learn Unreal Engine 5 for Blender Users — Complete Pipeline",
        creator: "Unreal Sensei",
        youtubeVideoId: "IQCNJ9Lpx-s",
        startSec: 0,
        endSec: null,
        whyItMatters: "Bridges Blender modeling, UVs, scale, and materials directly into UE 5.8.",
      },
    ],
    masteryGuide: [
      {
        heading: "Directing & Repairing AI-Generated 3D Assets in 2026–2029",
        prose: [
          "AI 3D generators can now produce rough prop meshes in sixty seconds — yet dropping raw AI meshes straight into Unreal Engine is a disaster. AI models routinely output scrambled UV islands, non-manifold geometry, centered pivots floating in mid-air, baked-in shadows painted onto the Albedo texture, and massive uncompressed 4K textures for a tiny coffee mug.",
          "Because you understand Blender topology, clean UVs, and GPU VRAM math, you get the best of both worlds: let AI generate rough sculptural base shapes, then pass them through a 10-minute Blender cleanup (ground the pivot, decimate or enable Nanite cleanly, author a simple box/convex collision hull, pack Ambient Occlusion/Roughness/Metallic into a single ORM texture, and cap texture resolution to real screen texel density).",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Drafting organic base sculptures, background prop silhouettes, and concept turnaround sheets.",
      humanMustOwn: "Pivot placement, real-world centimeter scale, clean UV texel density, ORM texture packing, simple collision hulls, and stripping baked lighting out of Albedo maps.",
      auditChecklist: [
        "Set pivot cleanly at the bottom-center resting surface of every prop.",
        "Pack AO (R), Roughness (G), Metallic (B) into ONE ORM texture (cuts 3 VRAM lookups to 1).",
        "Never leave Complex Per-Poly collision enabled on high-poly or AI-generated meshes.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "GPU Geometry Pipeline, Nanite Meshlets & BC7 VRAM",
      title: "Why Textures Eat Your VRAM & How Nanite Streams 128-Triangle Meshlets",
      explanation:
        "Nanite slices high-poly meshes into 128-triangle GPU clusters streamed on demand, while textures dominate VRAM and rely on hardware BC7 compression + Mipmap streaming.",
      keyMechanics: [
        "One uncompressed 4K RGBA texture = 64 MB VRAM; BC7 compressed with Mipmaps ≈ 21 MB decoded natively on GPU silicon.",
        "ORM channel packing cuts three grayscale textures into one single RGB lookup.",
        "Simple box/capsule collisions cost nanoseconds on CPU physics; per-poly collisions freeze physics.",
      ],
      bottleneckRule:
        "Audit `Required Texture Resolution` in the viewport so small props use 512px–1K textures instead of wasting 4K VRAM.",
    },
    verificationTaskTitle: "Import a Properly Scaled Custom Mesh (`SM_*`) With Simple Collision",
    verificationTaskInstructions:
      "Import a custom Blender/3D mesh (`SM_*`) into UE 5.8 with grounded pivot, clean material/ORM setup, simple collision hull, and verified scale beside the Mannequin.",
    verificationRubric:
      "Static Mesh Editor screenshot showing clean pivot, simple collision wireframe, and proper world scale.",
    conceptQuestions: [
      "What are the 4 most common defects in raw AI-generated 3D meshes that you must fix in Blender before shipping?",
      "How does ORM channel packing reduce both GPU VRAM usage and memory bandwidth?",
      "How does Nanite stream high-poly geometry without blowing up vertex shader costs?",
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
    track: "technical",
    order: 9,
    chapterLabel: "Animation & ML",
    title: "Rigging, Control Rig, Animation Blueprints & UE 5.8 ML Deformer",
    pillar: "Character Animation & ML",
    summary:
      "Master skeletal animation, IK Retargeting, Blend Spaces, Montages, Control Rig, and see how Unreal's GPU-accelerated ML Deformer brings neural muscle/cloth deformation into real-time games.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Core Craft",
        title: "Control Rig #1: Intro & Your First Controls | Unreal Engine",
        creator: "Unreal Control Rig",
        youtubeVideoId: "hhcpSXJ2zak",
        startSec: 0,
        endSec: null,
        whyItMatters: "Teaches in-engine procedural rigging and animation control directly inside UE 5.8.",
      },
      {
        id: "ai",
        kind: "ai",
        label: "2. AI / ML",
        title: "ML Deformer in Unreal Engine 5.6+ — Neural Real-Time Deformation",
        creator: "UE5 ML Deformer Workflow",
        youtubeVideoId: "GewALWuy3RQ",
        startSec: 0,
        endSec: null,
        whyItMatters: "Demonstrates real production Machine Learning inside Unreal: training lightweight neural networks that run on the GPU to approximate offline cloth/muscle physics.",
      },
    ],
    masteryGuide: [
      {
        heading: "How Character Animation Splits Between CPU SIMD and GPU Skinning",
        prose: [
          "Every animated character executes a two-stage hardware dance each frame. First, CPU worker threads evaluate your Animation Blueprint State Machine, Blend Spaces, and Control Rig IK using SIMD vector instructions to produce a flat array of 4×3 bone matrices. Next, that compact matrix palette is uploaded to the GPU, where the vertex shader transforms every vertex by blending up to four bone matrices (GPU Skinning).",
          "In UE 5.8, ML Deformer adds a third, cutting-edge stage: a tiny trained neural network evaluates right on the GPU in under a millisecond to add realistic fabric creases and muscle bulges that would otherwise require crushing real-time physics simulations. Combined with AI video-to-mocap cleanup via Control Rig, a single developer can now ship believable character motion that once demanded an entire animation department.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Extracting rough motion capture from smartphone video, retargeting base locomotion clips, and neural cloth/muscle deformation via ML Deformer.",
      humanMustOwn: "Weight-timing, foot-sliding cleanup in Control Rig, Fast-Path AnimBP optimization, and syncing AnimNotifies to crisp gameplay hit frames.",
      auditChecklist: [
        "Verify AnimGraph nodes display the lightning-bolt Fast Path icon (bypassing Blueprint VM).",
        "Eliminate foot-sliding on AI mocap clips using Control Rig IK foot locking.",
        "Configure Skeletal Mesh LODs to drop finger/face bones on distant characters.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "CPU SIMD Pose Eval, GPU Skinning & Neural Inference",
      title: "Bone Matrix Palettes, Fast-Path AnimBPs & Real-Time GPU ML Inference",
      explanation:
        "CPU worker threads compute bone matrices in parallel; GPU vertex shaders skin vertices and run lightweight ML Deformer neural inference directly on shader cores.",
      keyMechanics: [
        "Fast-Path AnimBPs read C++ variables directly without invoking Blueprint VM.",
        "Update Rate Optimization (URO) ticks distant background characters at 15–30Hz.",
        "ML Deformer replaces heavy CPU cloth/muscle solvers with a compact GPU neural pass.",
      ],
      bottleneckRule:
        "Never evaluate 150-bone skeletal rigs at 60Hz on distant crowd NPCs — configure Skeletal Mesh LODs and URO.",
    },
    verificationTaskTitle: "Wire a Responsive Control Rig or Locomotion AnimBP",
    verificationTaskInstructions:
      "Create or customize an Animation Blueprint (`ABP_*`) or Control Rig (`CR_*`) with smooth locomotion or procedural IK and capture it live in PIE.",
    verificationRubric:
      "Screenshot of AnimGraph / Control Rig + live character. Explains CPU vs. GPU skinning and ML Deformer's role.",
    conceptQuestions: [
      "Which part of character animation executes on the CPU and which executes on the GPU?",
      "What problem does Unreal Engine's ML Deformer solve using neural networks at runtime?",
      "Why does fixing foot-sliding and gameplay timing matter when using AI video-to-mocap clips?",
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
    track: "technical",
    order: 10,
    chapterLabel: "VFX",
    title: "Niagara Real-Time VFX — GPU Compute Shaders & Fill-Rate Control",
    pillar: "Visual Effects",
    summary:
      "Build impactful, performant visual effects from scratch: Niagara Emitters vs. Systems, CPU vs. GPU simulations, Mesh/Ribbon/Sprite renderers, and eliminating translucent overdraw.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Core Craft",
        title: "Unreal Engine 5 Niagara Full Course | Complete Beginner Guide",
        creator: "UE5 Niagara Full Course",
        youtubeVideoId: "NcJ1ZP7tFUk",
        startSec: 0,
        endSec: null,
        whyItMatters: "Comprehensive ground-up mastery of Niagara architecture, emitters, forces, and rendering.",
      },
    ],
    masteryGuide: [
      {
        heading: "Why Translucent Smoke Drops FPS Faster Than 100,000 Sparks",
        prose: [
          "Niagara lets you simulate particles either on the CPU (great for gameplay callbacks and precise physics queries up to a few thousand particles) or directly on the GPU via Compute Shaders (effortlessly updating 100,000+ sparks in parallel). Yet GPU particle count is rarely what kills real-world frame rates.",
          "The true silent killer of VFX performance is Pixel Overdraw. Whenever twenty huge semi-transparent smoke quads overlap right in front of the player's camera, the GPU must execute the translucent pixel shader twenty separate times for every single pixel on screen — exhausting GPU memory bandwidth and fill-rate. Using tight alpha cutout geometry, reducing spawn rates as cameras get close, and setting Fixed Bounds on GPU emitters keeps your VFX razor-fast.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Generating sprite flipbooks, noise masks, and initial color-curve ideas for elemental VFX.",
      humanMustOwn: "Timing curves (anticipation -> burst -> settle), gameplay readability, Fixed Bounds on GPU emitters, and auditing `Quad Overdraw`.",
      auditChecklist: [
        "Set explicit Fixed Bounds on every GPU Niagara emitter.",
        "Enable Cutout Bounding Geometry on translucent smoke/fire sprites to trim empty alpha corners.",
        "Inspect `Quad Overdraw` view mode up close to verify VFX never turn solid white.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "GPU Compute Shaders & Pixel Fill-Rate Overdraw",
      title: "GPU Parallel Particle Simulation vs. Translucent Bandwidth Limits",
      explanation:
        "GPU Niagara computes particle physics in parallel compute shaders, but stacked translucent sprites overwhelm pixel fill-rate and memory bandwidth.",
      keyMechanics: [
        "GPU emitters require Fixed Bounds because CPU cannot read back GPU positions without a pipeline stall.",
        "Every overlapping alpha-blended sprite multiplies fragment shader execution on those pixels.",
        "Cutout polygons shrink wasted transparent quad corners automatically.",
      ],
      bottleneckRule:
        "Always walk the camera directly through your fire/smoke Niagara systems while watching `stat gpu`.",
    },
    verificationTaskTitle: "Build a Multi-Emitter Niagara System (`NS_*`) With Fixed Bounds",
    verificationTaskInstructions:
      "Create a Niagara System (`NS_*`) combining at least 2 emitters (e.g., core glow + GPU sparks) with Fixed Bounds configured, trigger it in-level, and upload a viewport screenshot.",
    verificationRubric:
      "Screenshot of Niagara graph + live VFX in scene. Explains GPU compute vs. CPU simulation and translucent overdraw.",
    conceptQuestions: [
      "When should a Niagara Emitter run on the GPU versus the CPU?",
      "Why do GPU Niagara emitters require Fixed Bounds?",
      "Why can 15 huge overlapping smoke sprites tank FPS worse than 50,000 tiny sparks?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/NS_*.uasset"],
      description: "Verifies Niagara System (NS_*.uasset) in your UE 5.8 project.",
    },
  },
  {
    id: "S1-11",
    stageId: "S1",
    track: "technical",
    order: 11,
    chapterLabel: "Audio & Music",
    title: "MetaSounds, Adaptive Game Music & Real Audio DSP Hardware",
    pillar: "Audio & Music",
    summary:
      "Master interactive game audio and scoring — pairing UE 5.8 MetaSounds adaptive music with a veteran audio programmer's breakdown of real-time DSP threads, 48kHz buffers, and hardware mixing.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Core Craft",
        title: "Create Dynamic Music in Unreal Engine 5 with MetaSounds",
        creator: "MetaSounds Adaptive Music",
        youtubeVideoId: "5hfMsGZwYFI",
        startSec: 0,
        endSec: null,
        whyItMatters: "Teaches building procedural SFX and reactive vertical/horizontal music stems inside UE 5.8 MetaSounds.",
      },
      {
        id: "hardware",
        kind: "hardware",
        label: "2. Hardware",
        title: "Lessons Learned from a Decade of Audio Programming",
        creator: "Game Audio DSP Engineering",
        youtubeVideoId: "Vjm--AqG04Y",
        startSec: 0,
        endSec: null,
        whyItMatters: "Real-world engineering lessons on audio DSP threads, lock-free buffers, concurrency, memory budgets, and preventing audio crackles.",
      },
    ],
    masteryGuide: [
      {
        heading: "Why Audio Runs Under Stricter Real-Time Deadlines Than Graphics",
        prose: [
          "If a graphics frame drops from 16ms to 24ms once, half your players won't even blink. If your Audio Render Thread misses a single 10-millisecond hardware DMA buffer deadline at 48,000 samples per second, every player immediately hears a jagged, unmistakable pop or crackle. That is why game audio executes on a dedicated high-priority real-time DSP thread where heap allocations, mutex locks, and blocking disk reads are strictly forbidden.",
          "With UE 5.8 MetaSounds, you synthesize pitch, filter, and harmonic variation procedurally right inside the audio graph — eliminating robotic 'machine-gun' footsteps and allowing music stems to transition seamlessly on the exact musical beat when combat erupts. Paired with disciplined Sound Concurrency limits and disk streaming for long music stems, your audio stays lush and zero-hitch.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Drafting raw foley texture stems, ambient layers, and placeholder musical motifs for early greybox mood testing.",
      humanMustOwn: "Emotional dynamic range (silence vs. climax), seamless loop points, Sound Concurrency caps, spatial attenuation curves, and clear frequency mixing (keeping dialogue/SFX distinct from music).",
      auditChecklist: [
        "Assign Sound Concurrency caps to every rapid-fire SFX (footsteps, impacts, gunfire).",
        "Stream long music stems from disk; keep short UI/combat SFX resident in RAM.",
        "Check audio mix headroom so loud explosions never clip into digital distortion.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "Audio DSP Thread, 48kHz Sample Buffers & DAC",
      title: "Real-Time Audio Mixing, Buffer Underruns & RAM vs. Streaming",
      explanation:
        "Audio mixes on a dedicated real-time thread feeding 48kHz PCM samples into fixed hardware DMA buffers; exceeding voice budgets or blocking the thread causes audible crackles.",
      keyMechanics: [
        "512 samples @ 48kHz ≈ 10.6ms hard real-time deadline per mix buffer.",
        "Voice Concurrency caps simultaneous instances so chaotic scenes don't starve the DSP thread.",
        "MetaSounds generate sample-accurate procedural variation with tiny RAM footprint.",
      ],
      bottleneckRule:
        "Never spawn unbounded overlapping SFX without Concurrency rules — and never allocate memory or take locks on the audio thread.",
    },
    verificationTaskTitle: "Build an Interactive MetaSound (`MS_*`) Driven by Gameplay",
    verificationTaskInstructions:
      "Create a MetaSound Source (`MS_*`) with real-time parameter modulation (pitch/filter/stem switch) triggered from a Blueprint event, and capture the MetaSound graph.",
    verificationRubric:
      "Screenshot of MetaSound graph wired to gameplay trigger. Explains 48kHz buffer underruns, concurrency caps, and streaming vs. RAM.",
    conceptQuestions: [
      "Why is a 10ms delay on the Audio Render Thread far more jarring to players than a single 25ms graphics frame?",
      "Why should 4-minute music stems stream from disk while 0.2s UI clicks stay resident in RAM?",
      "How does MetaSounds eliminate repetitive 'machine-gun' sound effects?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/MS_*.uasset"],
      description: "Verifies MetaSound asset (MS_*.uasset) in your UE 5.8 project.",
    },
  },
  {
    id: "S1-12",
    stageId: "S1",
    track: "technical",
    order: 12,
    chapterLabel: "UI & Feel",
    title: "UMG UI/HUD Architecture, Responsive Menus & Game Feel ('Juice')",
    pillar: "UI/UX & Game Feel",
    summary:
      "Build responsive, event-driven UMG HUDs and menus that scale cleanly across 16:9 and ultrawide monitors while mastering input-to-photon latency and tactile game feel.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Core Craft",
        title: "Learn User Interface Blueprint Coding in Unreal Engine 5 (UMG)",
        creator: "UE5 UMG Mastery",
        youtubeVideoId: "cMb0fhyM-bw",
        startSec: 0,
        endSec: null,
        whyItMatters: "Teaches clean UMG widget hierarchies, anchoring, and responsive UI scripting.",
      },
    ],
    masteryGuide: [
      {
        heading: "Event-Driven UI & The Physics of Tactile Game Feel",
        prose: [
          "Every red 'Bind' property dropdown in Unreal's UMG Designer secretly executes a Blueprint function every single frame on the CPU Game Thread and forces Slate to re-measure layout geometry. On a busy HUD with twenty bindings, your UI alone can silently burn 2–3 milliseconds of precious frame time. Replace every single binding with Event-Driven updates: broadcast `OnHealthChanged` only on the exact frame damage occurs.",
          "Meanwhile, 'game feel' is grounded in physical latency and human perception. Between pressing a button and seeing the pixel react lies USB polling latency, Game Thread sampling, Render/GPU queueing, and monitor refresh scanout. Techniques like Input Buffering (remembering a jump pressed 120ms before landing), Coyote Time (allowing a jump 100ms after stepping off a ledge), subtle camera recoil, and 40ms hitstop make your game feel extraordinarily responsive even on standard 60Hz displays.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Mocking up HUD icon layouts, accessibility color-contrast checks, and localization string tables.",
      humanMustOwn: "Eliminating per-frame UMG bindings, testing controller + mouse navigation focus, and hand-tuning hitstop/camera-shake timing.",
      auditChecklist: [
        "Zero UMG property bindings (`Bind` dropdowns) — push updates purely via Event Dispatchers.",
        "Test HUD scaling at 1280×720, 1920×1080, and 2560×1080 ultrawide.",
        "Wrap static HUD clusters in `InvalidationBox` where appropriate.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "Input-to-Photon Latency & Slate Layout Caching",
      title: "How Hardware Latency Shapes Feel & Why Per-Frame UMG Bindings Hurt CPU",
      explanation:
        "Total latency sums input polling + CPU frame + GPU render + display scanout (~30–60ms at 60Hz), while UMG Tick bindings force unnecessary Slate layout passes every frame.",
      keyMechanics: [
        "Event-Driven UI drops HUD CPU cost to near-zero during steady frames.",
        "Anchors adapt widget margins cleanly across aspect ratios without stretching.",
        "Input Buffering + Coyote Time compensate gracefully for human reaction time and display latency.",
      ],
      bottleneckRule:
        "Never use UMG function bindings for HUD bars/text — always push updates from gameplay events.",
    },
    verificationTaskTitle: "Build an Event-Driven UMG HUD (`WBP_*`) + Feedback Trigger",
    verificationTaskInstructions:
      "Create a responsive `WBP_HUD` anchored cleanly across aspect ratios, updated exclusively via events (zero Tick/property bindings), and capture it live in PIE.",
    verificationRubric:
      "Screenshot of UMG Designer hierarchy + live PIE HUD. Explains event-driven UI performance and input-to-photon latency.",
    conceptQuestions: [
      "Why are per-frame UMG property bindings a hidden CPU bottleneck compared to Event Dispatchers?",
      "How do Anchors keep HUD elements clean between 16:9 and 21:9 ultrawide monitors?",
      "How do Input Buffering and Coyote Time overcome hardware/human latency to improve game feel?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/WBP_*.uasset"],
      description: "Verifies UMG Widget Blueprint (WBP_*.uasset) in your UE 5.8 project.",
    },
  },
  {
    id: "S1-13",
    stageId: "S1",
    track: "technical",
    order: 13,
    chapterLabel: "Systems & AI",
    title: "AI StateTree, SaveGame Persistence & `stat unit` Frame Profiling",
    pillar: "In-Game AI & Optimization",
    summary:
      "Build responsive NPCs with UE 5.8 StateTree, persist player progress cleanly with `USaveGame`, and diagnose CPU vs. GPU bottlenecks scientifically using `stat unit` and Unreal Insights.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Core Craft",
        title: "Unreal Engine 5 Tutorial — State Trees Part 1: Overview",
        creator: "UE5 StateTree AI",
        youtubeVideoId: "MuWRxuz1bjE",
        startSec: 0,
        endSec: null,
        whyItMatters: "Introduces Unreal's modern, lightweight StateTree architecture replacing clunky legacy Behavior Tree + Blackboard setups.",
      },
    ],
    masteryGuide: [
      {
        heading: "Scientific Performance Diagnosis: Never Optimize Blind",
        prose: [
          "At 60 FPS, every frame has an absolute budget of 16.67 milliseconds; at 120 FPS, only 8.33 milliseconds. Guessing what makes a game slow is the biggest time-waster in game development. Run `stat unit` first: it prints `Game` (CPU gameplay/AI/physics), `Draw` (CPU Render Thread submitting commands), and `GPU` (graphics card rendering pixels).",
          "Because these three stages run pipelined in parallel, your frame time equals the MAXIMUM of those three numbers — not their sum. If `GPU = 21ms` and `Game = 6ms`, rewriting all your AI code in assembly will give you literally 0.0 extra FPS. Always attack the highest number first, and always profile in a Standalone build because the Unreal Editor UI consumes significant CPU and GPU overhead of its own.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Drafting StateTree state transition tables, generating save-schema migration checks, and summarizing Unreal Insights CSV traces.",
      humanMustOwn: "Staggering AI NavMesh pathfinding requests across frames, tuning AI perception sight intervals, and verifying `stat unit` in Standalone builds.",
      auditChecklist: [
        "Verify NPCs don't re-run full NavMesh A* pathfinding every single frame.",
        "Validate SaveGame version numbers so future updates never corrupt old player saves.",
        "Measure `stat unit` in Standalone mode before and after every optimization.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "16.67ms Frame Budget & Spatial NavMesh Queries",
      title: "Pipelined Thread Budgets (Game vs. Draw vs. GPU) & AI Pathfinding Cost",
      explanation:
        "Frame time equals `max(Game, Draw, GPU)`. Unthrottled AI pathfinding and line-of-sight traces spike the CPU Game Thread.",
      keyMechanics: [
        "60 FPS = 16.67ms budget; 120 FPS = 8.33ms budget.",
        "Stagger NavMesh repathing and AI sight checks across frames for smooth frame pacing.",
        "Always profile outside the Editor in a Standalone/Development packaged build.",
      ],
      bottleneckRule:
        "Optimize ONLY the highest number in `stat unit` — optimizing non-bottleneck threads yields zero FPS gain.",
    },
    verificationTaskTitle: "Build a StateTree AI Agent + `stat unit` Bottleneck Capture",
    verificationTaskInstructions:
      "Implement a StateTree/AI agent navigating a NavMesh (plus optional SaveGame checkpoint) and submit a PIE/Standalone screenshot with `stat fps` and `stat unit` visible.",
    verificationRubric:
      "Screenshot showing active AI agent + `stat unit` numbers. Student correctly identifies their current hardware bottleneck thread.",
    conceptQuestions: [
      "If `stat unit` shows Game=5ms, Draw=4ms, GPU=22ms, what is your FPS and which hardware subsystem is the bottleneck?",
      "Why is UE 5.8 StateTree cleaner and lighter than legacy Behavior Tree + Blackboard setups?",
      "How do you prevent 40 active AI enemies from causing CPU pathfinding hitches?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiredAssetPatterns: ["Content/**/*.umap"],
      description: "Verifies updated map with NavMesh/AI setup in your UE 5.8 project.",
    },
  },
  {
    id: "S1-14",
    stageId: "S1",
    track: "technical",
    order: 14,
    chapterLabel: "Ship Game",
    title: "Packaging Windows `.exe`, DX12 PSO Pre-Caching & Indie Game Business",
    pillar: "Shipping & Commercial Launch",
    summary:
      "Finish what 95% of developers never do: cook and package a standalone Windows `.exe`, eliminate DirectX 12 shader compilation stutter via PSO pre-caching, and execute a real Steam/itch.io commercial launch.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Core Craft",
        title: "Unreal Engine 5 — Complete End-to-End Game Build Course",
        creator: "freeCodeCamp — Full UE5 Course",
        youtubeVideoId: "6UlU_FsicK8",
        startSec: 0,
        endSec: null,
        whyItMatters: "Reinforces end-to-end game completion discipline from core loop through final playable package.",
      },
    ],
    masteryGuide: [
      {
        heading: "Shipping Turns You From a Hobbyist Into a Real Game Developer",
        prose: [
          "Packaging a Shipping/Development Windows `.exe` exposes every hidden flaw the Editor politely hid from you: unreferenced maps missing from Packaging Settings, uncooked assets, hardcoded file paths, and DirectX 12 Pipeline State Object (PSO) shader compilation stutter. On players' PCs, DX12 drivers must compile Unreal's shader bytecode into hardware microcode matching their exact GPU model and driver version; enabling UE 5.8 PSO Precaching compiles those pipelines cleanly during loading screens instead of freezing mid-combat.",
          "Commercially, shipping is a discipline of ruthless scoping and clear positioning. Build a tight, unforgettable Vertical Slice finishable in 2–4 months rather than a 5-year dream epic. Put your highest craft into the three assets that actually drive Steam/itch.io conversion: a legible high-contrast Store Capsule, a 30-second gameplay-first Trailer (hook in the first 3 seconds — zero slow studio logos!), and early playtests with real strangers who owe you nothing.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Drafting Steam store copy variations, localization drafts, press-kit checklists, and summarizing playtester feedback logs.",
      humanMustOwn: "Vertical slice scope discipline, real gameplay trailer capture, hand-crafted capsule art direction, PSO stutter testing on mid-range hardware, and final launch execution.",
      auditChecklist: [
        "Package and run your `.exe` on a clean folder outside Unreal Editor at least once every 2 weeks.",
        "Verify PSO Precaching is enabled to prevent DX12 first-launch shader hitches.",
        "Watch 3 strangers play your packaged `.exe` silently without giving hints — fix every spot where they get confused.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "DX12/Vulkan PSO Shader Compilation & IoStore Packaging",
      title: "Eliminating First-Launch Shader Stutter & Shipping Tight Zen/IoStore Builds",
      explanation:
        "DirectX 12 drivers compile HLSL shaders into GPU-specific machine code (PSOs) on each player's machine; PSO Precaching moves that work off the gameplay frame, while IoStore compresses cooked assets for fast streaming.",
      keyMechanics: [
        "Cooking strips Editor-only data and optimizes textures/meshes for the target OS.",
        "PSO Precaching eliminates 50–300ms combat stutters on players' DX12 GPUs.",
        "IoStore/Zen container packing cuts load times and shrinks Steam patch download sizes.",
      ],
      bottleneckRule:
        "Always clear your GPU shader cache and test a fresh packaged `.exe` launch before uploading to Steam or itch.io.",
    },
    verificationTaskTitle: "Package a Standalone Playable Windows `.exe` + Launch Plan",
    verificationTaskInstructions:
      "Package a playable Windows `.exe` build from UE 5.8, run it outside the Editor, upload a screenshot of the running `.exe`, and include your 1-page Vertical Slice & itch.io/Steam launch checklist.",
    verificationRubric:
      "Screenshot of standalone packaged Windows game + realistic commercial launch checklist covering vertical slice, capsule/trailer, playtesting, and PSO testing.",
    conceptQuestions: [
      "What hardware/driver process causes DirectX 12 'shader compilation stutter' on players' PCs, and how does PSO precaching solve it?",
      "What are the 3 highest-leverage store assets on Steam or itch.io for converting impressions into wishlists?",
      "Why must you package and playtest standalone builds months before launch week?",
    ],
    localCheckSpec: {
      requiresUe58: true,
      requiresPackagedExe: true,
      description: "Verifies a packaged Windows .exe build exists inside your UE 5.8 project folder.",
    },
  },
];
