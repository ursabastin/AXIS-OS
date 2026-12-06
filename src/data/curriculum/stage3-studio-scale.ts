import type { LearningModule } from "@/types/domain";

export const STAGE3_STUDIO_SCALE_MODULES: LearningModule[] = [
  {
    id: "S3-01",
    stageId: "S3",
    track: "technical",
    order: 301,
    chapterLabel: "Studio 1",
    title: "Server-Authoritative Multiplayer, Replication, RPCs & UDP Hardware",
    pillar: "Multiplayer Networking",
    summary:
      "Master real-time networked engineering: Server Authority, Property Replication, RepNotifies, RPCs, Net Relevancy, Iris, and the physical UDP/MTU packet mechanics underneath every multiplayer game.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Replication Core",
        title: "Multiplayer Replication Basics in Unreal Engine 5",
        creator: "UE5 Multiplayer Fundamentals",
        youtubeVideoId: "ef6SeknakeU",
        startSec: 0,
        endSec: null,
        whyItMatters: "Grounds server authority, replicated variables, and net roles from scratch.",
      },
      {
        id: "rpcs",
        kind: "craft",
        label: "2. RPCs & Authority",
        title: "Unreal Engine 5 Tutorial — Multiplayer Replication: RPCs",
        creator: "UE5 Netcode Deep-Dive",
        youtubeVideoId: "_woYArcO8xQ",
        startSec: 0,
        endSec: null,
        whyItMatters: "Clarifies Server, Client, and Multicast RPCs and why persistent state must use RepNotifies instead of RPCs.",
      },
    ],
    masteryGuide: [
      {
        heading: "Why Real-Time Games Run Custom Reliability Over Raw UDP Packets",
        prose: [
          "Web apps use TCP because missing a single byte of HTML would corrupt the page. In a 60Hz multiplayer shooter, TCP is fatal: when one packet drops across the internet, TCP halts the entire stream waiting for retransmission ('Head-of-Line Blocking'), freezing the match and causing violent rubber-banding. Unreal's NetDriver therefore sends compact bit-packed datagrams over raw UDP sized safely beneath the ~1200–1400 byte Ethernet MTU so routers never fragment packets.",
          "Always enforce Server Authority: clients send *intentions* (button inputs), the server validates and simulates truth, and state flows back via Replicated properties (`RepNotify`) so late-joining players automatically see the current world state rather than missing transient Multicast RPCs.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Generating `GetLifetimeReplicatedProps` boilerplate, `OnRep_*` function signatures, and automated multiplayer soak-test scripts.",
      humanMustOwn: "Anti-cheat server validation (never trusting client damage/position claims), bandwidth budgets, and testing under simulated 120ms lag + 3% packet loss.",
      auditChecklist: [
        "Confirm no Server RPC blindly accepts client-calculated damage or teleport coordinates.",
        "Use `RepNotify` for persistent state (doors, health, equipment); reserve Multicast RPCs for fleeting cosmetic VFX/SFX.",
        "Always playtest with PIE Network Emulation (`PktLag=120`, `PktLoss=3`).",
      ],
    },
    hardwareDeepDive: {
      subsystem: "NIC, UDP Datagrams, Ethernet MTU & Tick-Rate Bandwidth",
      title: "Avoiding TCP Head-of-Line Blocking & Scaling Server Bandwidth",
      explanation:
        "UDP avoids TCP retransmission stalls; Net Relevancy and Cull Distance keep outbound server bits/sec within realistic home/cloud NIC limits.",
      keyMechanics: [
        "Keep UDP packets below ~1200 bytes to avoid IP fragmentation across internet routers.",
        "Authority (Server), AutonomousProxy (local owning player), SimulatedProxy (other players).",
        "Net Relevancy skips replicating distant hidden enemies to save server CPU and bandwidth.",
      ],
      bottleneckRule:
        "Never test multiplayer solely at 0ms localhost ping — enable 120ms simulated lag on Day 1.",
    },
    verificationTaskTitle: "Build a Server-Authoritative Mechanic Verified Under 120ms Lag",
    verificationTaskInstructions:
      "Build a 2-player PIE Listen-Server test using a Server RPC + RepNotify persistent state change, enable 120ms lag in PIE Net Emulation, and capture both client windows in sync.",
    verificationRubric:
      "Screenshot showing 2 synced PIE windows with clean Server Authority, RepNotify state, and clear UDP/MTU grasp.",
    conceptQuestions: [
      "Why does TCP Head-of-Line Blocking ruin real-time action games compared to Unreal's custom reliability over UDP?",
      "Why must a persistent door state use a Replicated variable / RepNotify rather than a Multicast RPC?",
      "What security exploit happens if a Server RPC trusts a client-sent `DamageAmount` float?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Multiplayer Replication Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S3-02",
    stageId: "S3",
    track: "technical",
    order: 302,
    chapterLabel: "Studio 2",
    title: "Gameplay Ability System (GAS) — Scalable Combat & Client Prediction",
    pillar: "AAA Gameplay Architecture",
    summary:
      "Master Epic's battle-tested combat & RPG framework: `UAbilitySystemComponent`, `UAttributeSet`, `UGameplayAbility`, `UGameplayEffect`, `FGameplayTag`, and lag-hiding Client-Side Prediction.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. GAS Setup",
        title: "Unreal Engine's Gameplay Ability System — Part 1: The Setup",
        creator: "GAS Architecture",
        youtubeVideoId: "1QgGyndH_u4",
        startSec: 0,
        endSec: null,
        whyItMatters: "Establishes clean C++ GAS initialization, Attributes, and Ability ownership.",
      },
      {
        id: "multiplayer",
        kind: "craft",
        label: "2. GAS Multiplayer",
        title: "Unreal Engine's Gameplay Ability System — Multiplayer & Prediction",
        creator: "GAS Networking",
        youtubeVideoId: "jDKR5nsFmvU",
        startSec: 0,
        endSec: null,
        whyItMatters: "Demonstrates how GAS hides 100ms fiber-optic latency using Prediction Keys and authoritative server reconciliation.",
      },
    ],
    masteryGuide: [
      {
        heading: "Defeating the Speed of Light With Predictive Execution",
        prose: [
          "Even in pure glass fiber, light needs ~60–100ms to cross a continent and return — a hard physical law no engine optimization can eliminate. If a player presses Dash and waits 100ms for the server to approve it, combat feels like wading through mud.",
          "Unreal's Gameplay Ability System (GAS) solves this with Scoped Prediction Keys: your local CPU immediately predicts the Dash animation, stamina cost, and VFX on Frame 0 while sending the request to the server. If the server agrees, the player experiences zero perceived latency; if the server says you were stunned 10ms earlier, GAS cleanly rolls back only that Prediction Key's effects. Even in single-player games, GAS's hierarchical `GameplayTags` and `GameplayEffects` prevent the exponential `if/else` boolean spaghetti that kills complex combat games.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Generating `ATTRIBUTE_ACCESSORS` macros, GameplayTag registries, and GameplayEffect data tables.",
      humanMustOwn: "Tag taxonomy design (`Ability.*`, `State.*`, `Cooldown.*`), prediction window discipline, and Attribute clamping in `PreAttributeChange`/`PostGameplayEffectExecute`.",
      auditChecklist: [
        "Place `AbilitySystemComponent` on `PlayerState` for persistent multiplayer players (survives Pawn respawn).",
        "Keep Attribute clamping (`Health = Clamp(0, MaxHealth)`) inside `PostGameplayEffectExecute`.",
        "Use `GameplayTags` for ability blocking/cancelling instead of boolean flags.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "Fiber-Optic Speed-of-Light RTT & Speculative Client CPU Prediction",
      title: "Balancing Local CPU Speculation Against Authoritative Server Rollback",
      explanation:
        "Physical network RTT (~40–120ms) cannot be eliminated; GAS uses scoped prediction keys to run responsive local state with surgical rollback.",
      keyMechanics: [
        "BaseValue (permanent stat) vs. CurrentValue (temporary buffs/debuffs) cleanly separated in `AttributeSet`.",
        "Hierarchical GameplayTags evaluate bit-indexed tag queries in nanoseconds.",
        "GameplayCues replicate lightweight combat VFX/SFX cues cheaply across the network.",
      ],
      bottleneckRule:
        "Adopt GAS as soon as your game has 5+ interacting abilities, status effects, or multiplayer combat.",
    },
    verificationTaskTitle: "Architect a GAS `AttributeSet` + `GameplayEffect` + Tag Hierarchy",
    verificationTaskInstructions:
      "Enable GameplayAbilities in UE 5.8, implement or architect a Health/Stamina `AttributeSet`, Damage/Cooldown `GameplayEffect`, and clean `GameplayTag` tree (`State.*`, `Ability.*`, `Cooldown.*`).",
    verificationRubric:
      "Working GAS setup or crisp C++ `AttributeSet` + `GameplayEffect` architecture with clear grasp of client prediction keys.",
    conceptQuestions: [
      "How do GAS Prediction Keys hide 100ms physical network latency during combat?",
      "Why does `UAttributeSet` separate `BaseValue` from `CurrentValue`?",
      "Why is `PlayerState` often a better owner for `AbilitySystemComponent` than `ACharacter` in multiplayer?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "GAS Architecture Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S3-03",
    stageId: "S3",
    track: "technical",
    order: 303,
    chapterLabel: "Studio 3",
    title: "Procedural Content Generation (PCG) & World Partition Open-World Streaming",
    pillar: "Large Worlds & PCG",
    summary:
      "Build vast, handcrafted-feeling worlds as a small team: node-based PCG biomes, World Partition spatial grid cells, Data Layers, HLODs, and NVMe streaming memory budgets.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. PCG + Partition",
        title: "How to Use PCG with World Partition in Unreal Engine 5",
        creator: "UE5 PCG Systems",
        youtubeVideoId: "0Ss1E4bIkF4",
        startSec: 0,
        endSec: null,
        whyItMatters: "Connects Procedural Content Generation directly to World Partition grid cells so giant worlds stream cleanly.",
      },
      {
        id: "openworld",
        kind: "craft",
        label: "2. Open World Pipeline",
        title: "How to Create an Open World in Unreal Engine 5 (PCG & World Partition)",
        creator: "UE5 Open World",
        youtubeVideoId: "Uvce5nRrzk8",
        startSec: 0,
        endSec: null,
        whyItMatters: "Combines Terrain, Water, PCG, and World Partition into a unified large-world production workflow.",
      },
    ],
    masteryGuide: [
      {
        heading: "Fitting a 64 km² World Inside 8 GB of GPU VRAM",
        prose: [
          "An open world is an illusion orchestrated by asynchronous hardware streaming. World Partition slices your landscape into a spatial grid of cells; as the player runs north, background I/O threads stream upcoming cells asynchronously from NVMe SSD into RAM/VRAM while unloading cells left behind, replacing distant unloaded terrain with lightweight pre-baked Hierarchical LOD (HLOD) meshes.",
          "Pairing World Partition with Unreal's Procedural Content Generation (PCG) framework gives a solo developer studio-scale leverage: you sculpt the macro landmarks and spline roads by hand, while deterministic PCG rules populate cliffs, moss, pebbles, and forests automatically per grid cell as GPU-instanced meshes — updating instantaneously whenever you move a road or building.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Suggesting biome ecological distribution rules (slope/altitude/moisture curves) and generating variation seed tables.",
      humanMustOwn: "Hand-crafted focal landmarks, tuning World Partition cell sizes & loading ranges, building HLODs, and preventing `TEXTURE STREAMING POOL OVER BUDGET` spikes.",
      auditChecklist: [
        "Verify PCG spawns partition cleanly across World Partition grid cells.",
        "Build HLODs so distant mountain/city silhouettes stay visible without keeping high-detail cells loaded.",
        "Fly at max vehicle/sprint speed across cell borders to verify zero streaming hitching.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "NVMe Async Streaming, RAM Cell Budgets & VRAM Texture Pools",
      title: "Streaming Gigabytes Smoothly Into Fixed RAM & 8 GB VRAM Envelopes",
      explanation:
        "World Partition streams spatial grid cells asynchronously off SSD while HLOD proxies cover the horizon; exceeding `r.Streaming.PoolSize` causes blurry mipmap fallback.",
      keyMechanics: [
        "Smaller grid cells reduce peak RAM per step; larger cells reduce streaming boundary transitions.",
        "Data Layers stream alternate world states cleanly without duplicating map geometry.",
        "Red `TEXTURE STREAMING POOL OVER BUDGET` warnings signal immediate VRAM pressure.",
      ],
      bottleneckRule:
        "Test streaming at your game's fastest travel speed (sprint/mount/vehicle) on a mid-range SSD before scaling map size.",
    },
    verificationTaskTitle: "Build a Partitioned PCG Biome Inside World Partition",
    verificationTaskInstructions:
      "Create a World Partition level with a PCG Graph scattering terrain-aware props/foliage by slope/normal filter, verify cell bounds, and capture both the PCG Graph and populated terrain.",
    verificationRubric:
      "Screenshot of PCG graph + populated partitioned map. Explains spatial cell streaming, HLODs, and VRAM pool budgets.",
    conceptQuestions: [
      "How do World Partition grid cells and HLODs let an open world run inside an 8 GB VRAM GPU?",
      "Why does deterministic PCG beat manually painting 50,000 individual foliage props when iterating on a level?",
      "What hardware condition triggers Unreal's red `TEXTURE STREAMING POOL OVER BUDGET` warning?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "PCG & World Partition Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S3-N4",
    stageId: "S3",
    track: "narrative",
    order: 304,
    chapterLabel: "Story + AI 4",
    title: "Systemic & Branching Narrative Architecture in UE 5.8 + Guardrailed AI NPCs",
    pillar: "Interactive Narrative Systems",
    summary:
      "Translate written human psychology into clean Unreal Engine systems — DataTables, GameplayTag world-state graphs, narrative greyboxing — and learn how to constrain AI-driven NPC dialogue so it deepens immersion without hallucinating lore.",
    lessons: [
      {
        id: "craft",
        kind: "narrative",
        label: "1. Narrative Systems (GDC)",
        title: "GDC: Turn Your Writers Into Programmers — Greyboxing Narrative Systems",
        creator: "GDC Official",
        youtubeVideoId: "JGZQSFvcQzo",
        startSec: 0,
        endSec: null,
        whyItMatters: "Industry blueprint for bridging story scripts into testable, data-driven game state graphs early in production.",
      },
      {
        id: "ai",
        kind: "ai",
        label: "2. AI Agents & UE5",
        title: "Unreal MCP & AI Integration Architecture for Live Game Worlds",
        creator: "AI Game Systems",
        youtubeVideoId: "Nqa6SnrajOc",
        startSec: 0,
        endSec: null,
        whyItMatters: "Demonstrates structuring typed tool interfaces and guardrails when connecting AI models to Unreal world state.",
      },
    ],
    masteryGuide: [
      {
        heading: "Turning Authored Emotion Into Clean Data-Driven State Machines",
        prose: [
          "A story written in a Word document does not exist in a game until it is represented as clean runtime state. Never hardcode quest progression into tangled Level Blueprint booleans (`bTalkedToGuard2`, `bFoundKey3`). Instead, model your entire world's narrative memory as a hierarchical `FGameplayTagContainer` (`World.Faction.IronGuild.Betrayed`, `Companion.Aria.Trust.High`, `Quest.Lighthouse.PowerRestored`) paired with structured DataTables / DataAssets for dialogue lines, speaker emotion tags, and MetaSound voice triggers.",
          "Because every quest and NPC checks clean GameplayTags, adding a callback line three hours later ('I heard what you did at the Lighthouse...') takes two minutes and zero fragile wiring — creating the unforgettable feeling of a living world that truly remembers the player.",
        ],
      },
      {
        heading: "The Future of AI NPCs (2026–2029): Guardrailed Improvisation, Never Unconstrained Chatbots",
        prose: [
          "Dropping an unconstrained LLM chatbot inside a fantasy or horror NPC destroys immersion in thirty seconds: players ask it for Python code or trick it into breaking character, and generic verbose chatbot responses kill dramatic pacing. The winning studio architecture for the next decade is Guardrailed Hybrid Narrative: human writers author every critical plot beat, moral choice, and emotional climax, while lightweight local Small Language Models (SLMs) or constrained cloud prompts — strictly bounded by the NPC's `GameplayTag` knowledge state, secret constraints, and a 2-sentence length cap — generate reactive ambient barks, shopkeeper banter, and dynamic rumor variations grounded in what the player ACTUALLY did in the world.",
        ],
        calloutLabel: "The Iron Rule of AI in Storytelling",
        calloutBody:
          "Never let AI own your protagonist's emotional climax or your world's core theme. Use authored craft for high-stakes human drama, and tightly guardrailed state-grounded AI strictly for systemic reactivity.",
      },
    ],
    aiProtocol: {
      aiAutomates: "Generating systemic NPC ambient barks, checking branching state graphs for unreachable quests, and grounding optional reactive banter in GameplayTag world state.",
      humanMustOwn: "Every authored plot turning point, character voice authenticity, strict lore/length guardrails, and fallback deterministic lines when offline.",
      auditChecklist: [
        "Store all narrative world state as clean `GameplayTags` (serializable directly into `USaveGame`).",
        "Every optional AI-generated NPC feature MUST have a clean deterministic offline fallback.",
        "Cap reactive NPC responses to <= 2 crisp sentences grounded strictly in known world tags.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "Local SLM VRAM/NPU Budgets vs. Cloud Latency",
      title: "Running Guardrailed On-Device AI Without Starving Your GPU",
      explanation:
        "A 3B–7B quantized local language model consumes 2–5 GB of VRAM and GPU compute cycles; running it recklessly on the main GPU drops rendering FPS unless offloaded to CPU/NPU or quantized aggressively.",
      keyMechanics: [
        "DataTable + GameplayTag narrative state uses kilobytes of RAM and runs in microseconds.",
        "Local SLM inference competes directly with Unreal textures/Lumen for GPU VRAM unless scheduled on NPU/CPU or small quantized weights.",
        "Always run AI text/voice generation asynchronously off the Game Thread.",
      ],
      bottleneckRule:
        "Never sacrifice 60 FPS gameplay stability or offline playability for gimmicky AI chat — authored subtext always wins.",
    },
    verificationTaskTitle: "Architect a GameplayTag World-State Narrative Graph + Guardrail Spec",
    verificationTaskInstructions:
      "Design your game's `GameplayTag` world-state taxonomy, a DataTable dialogue row struct (`Speaker`, `EmotionTag`, `RequiredWorldTags`, `GrantedWorldTags`, `SubtextLine`), and a strict Guardrail Spec for any systemic NPC reactivity.",
    verificationRubric:
      "Clean, SaveGame-ready data-driven narrative architecture with disciplined authored-vs-AI boundaries.",
    conceptQuestions: [
      "Why is a `GameplayTagContainer` + DataTable narrative state machine dramatically cleaner than Level Blueprint booleans?",
      "Why do unconstrained LLM chatbots break immersion inside serious narrative games, and how does Guardrailed Hybrid Narrative fix this?",
      "What GPU VRAM tradeoff occurs if you run a local language model alongside Unreal Engine 5.8?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Systemic Narrative Architecture Milestone — verified via In-App Rubric.",
    },
  },
  {
    id: "S3-04",
    stageId: "S3",
    track: "technical",
    order: 305,
    chapterLabel: "Studio 4",
    title: "Cross-Platform Graphics Scaling, `ProfileGPU` & Handheld/Laptop Hardware",
    pillar: "Performance Engineering",
    summary:
      "Scale one UE 5.8 game gracefully from flagship RTX desktops down to 15W Steam Deck / laptop APUs using `ProfileGPU`, Unreal Insights, TSR/DLSS/FSR upscaling, and Scalability Groups.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Unreal Fest 2025",
        title: "Technical Artist's Guide to Profiling in Unreal Engine (Unreal Fest 2025)",
        creator: "Unreal Engine Official",
        youtubeVideoId: "mCZRHljYnZA",
        startSec: 0,
        endSec: null,
        whyItMatters: "Modern Unreal Fest breakdown of diagnosing ShadowDepths, BasePass, Lumen, and PostProcess millisecond costs.",
      },
    ],
    masteryGuide: [
      {
        heading: "Designing for Real Players' Hardware — Not Just Your Dev Workstation",
        prose: [
          "Check the Steam Hardware Survey before locking your visual specs: most paying PC gamers run mid-range 60-class GPUs (8 GB VRAM), gaming laptops that thermally throttle after ten minutes, or 15W unified-memory handheld APUs like the Steam Deck. A desktop RTX card enjoys 500–1000 GB/s of dedicated GDDR6X bandwidth; a handheld APU shares ~80 GB/s of system LPDDR5 between CPU and GPU simultaneously.",
          "Press `Ctrl+Shift+,` (`ProfileGPU`) to see the exact millisecond breakdown of every GPU pass. Almost always, three passes dominate: Virtual Shadow Maps (`ShadowDepths`), `Lumen`, and `BasePass` / translucency. Pairing Temporal Super Resolution (TSR) at 67–75% internal screen percentage with tuned Low/Medium/High/Epic Scalability Groups doubles your addressable market without compromising artistic identity.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Generating `DefaultScalability.ini` preset matrices and comparing frame-time CSV benchmarks across commits.",
      humanMustOwn: "Reading `ProfileGPU` captures, tuning Virtual Shadow Map page pools, and visually verifying Low/Medium presets still preserve your art direction.",
      auditChecklist: [
        "Run `Ctrl+Shift+,` (`ProfileGPU`) and record your top 3 GPU passes in milliseconds.",
        "Test your game at Low, Medium, High, and Epic scalability groups + 70% TSR.",
        "Verify VRAM stays comfortably under 6.5 GB on High settings for 8 GB GPUs.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "GDDR6X Discrete GPUs vs. Unified LPDDR5 APUs & Thermal Envelopes",
      title: "Why Memory Bandwidth & Virtual Shadow Maps Dominate Mid-Range Hardware",
      explanation:
        "Handheld/laptop APUs share slower system memory between CPU and GPU under tight 15–45W thermal limits; TSR upscaling and tuned shadow pools keep frame times smooth.",
      keyMechanics: [
        "TSR renders internally at 67–75% pixels and reconstructs crisp native resolution.",
        "Virtual Shadow Maps (VSM) page pool exhaustion causes heavy GPU invalidation spikes.",
        "`ProfileGPU` (`Ctrl+Shift+,`) reveals exact millisecond costs per render pass.",
      ],
      bottleneckRule:
        "Attack the #1 heaviest pass in `ProfileGPU` first — never micro-optimize a 0.1ms pass while shadows cost 9ms.",
    },
    verificationTaskTitle: "Capture & Diagnose a Full `ProfileGPU` + Scalability Report",
    verificationTaskInstructions:
      "Run `ProfileGPU` (`Ctrl+Shift+,`) inside your UE 5.8 scene, record your top 3 GPU passes in ms, test Low vs. Epic scalability, and explain your concrete optimization adjustments.",
    verificationRubric:
      "Screenshot of GPU Visualizer + accurate pass-by-pass hardware diagnosis and scalability plan.",
    conceptQuestions: [
      "What memory-bandwidth and thermal hardware constraints separate a desktop RTX GPU from a 15W Steam Deck / laptop APU?",
      "How does TSR / DLSS / FSR boost FPS without making the game look like blurry 720p?",
      "How do you open Unreal's GPU Visualizer and identify your #1 rendering bottleneck?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Cross-Platform Profiling Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S3-05",
    stageId: "S3",
    track: "technical",
    order: 306,
    chapterLabel: "Studio 5",
    title: "Online Services (EOS / Steam), NAT Relays, Cloud Economics & Telemetry",
    pillar: "Live-Ops & Online Services",
    summary:
      "Ship real multiplayer infrastructure without going broke: Epic Online Services (EOS) & Steam lobbies, NAT relay networking, headless Linux `-nullrhi` dedicated servers, crash telemetry, and modding support.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. EOS Integration",
        title: "Unreal Engine 5 Epic Online Services — Set Up EOS for Multiplayer",
        creator: "EOS Multiplayer Setup",
        youtubeVideoId: "Fd9m4cG2hnU",
        startSec: 0,
        endSec: null,
        whyItMatters: "Practical guide to wiring cross-platform lobbies, auth, and free NAT relay networking via EOS.",
      },
    ],
    masteryGuide: [
      {
        heading: "Indie Online Infrastructure Economics: Don't Burn Cash on Unneeded Servers",
        prose: [
          "Most players sit behind strict home or mobile Carrier-Grade NAT firewalls that drop unsolicited direct UDP traffic. Epic Online Services (EOS) and Steam Datagram Relay solve this for $0/month by routing encrypted packets through global relay PoPs while hiding player IP addresses against DDoS attacks.",
          "Know the economics before choosing your topology: for 2–8 player co-op or indie games, a Player-Hosted Listen Server using EOS/Steam Relay costs $0/month forever even if 100,000 people play your game. Reserve cloud Dedicated Servers (compiled as stripped headless Linux binaries running with `-nullrhi` and zero GPU) strictly for competitive PvP or persistent worlds whose revenue model covers monthly per-CCU cloud compute bills.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Clustering incoming production crash callstacks by root cause and drafting online subsystem config templates.",
      humanMustOwn: "Choosing $0 Listen-Server Relay vs. Dedicated Server economics, securing API/client secrets outside game binaries, and wiring real crash telemetry before launch.",
      auditChecklist: [
        "Never embed private server admin keys inside shipped client `.pak` files.",
        "Configure crash symbol uploads (`.pdb`) so player crash reports resolve to exact C++ line numbers.",
        "Test real cross-network lobby joining over two separate internet connections (e.g., PC Wi-Fi + mobile hotspot).",
      ],
    },
    hardwareDeepDive: {
      subsystem: "NAT Firewalls, Global Edge Relays & Headless `-nullrhi` Linux Servers",
      title: "Why Home Routers Break Direct P2P & How Headless Cloud Servers Scale",
      explanation:
        "Relays punch cleanly through strict NAT without exposing home IPs; headless Linux dedicated servers strip GPU rendering (`-nullrhi`) to maximize match density per cloud CPU.",
      keyMechanics: [
        "Listen Server + EOS/Steam Relay = $0/month cloud hosting for indie co-op.",
        "Headless Dedicated Server (`-nullrhi`) runs pure CPU simulation + networking with zero GPU needed.",
        "Symbolized crash telemetry turns mysterious 'it crashed on my PC' reviews into 10-minute fixes.",
      ],
      bottleneckRule:
        "Calculate your worst-case monthly cloud server bill at 50,000 concurrent players before committing to dedicated servers.",
    },
    verificationTaskTitle: "Author Your Online Services, Relay Economics & Crash Telemetry Plan",
    verificationTaskInstructions:
      "Write your concrete online services blueprint: Listen-Server Relay vs. Dedicated Server choice + CCU cost math, EOS/Steam integration steps, and crash reporting workflow.",
    verificationRubric:
      "Financially and technically sound online systems plan demonstrating NAT relay mastery and crash telemetry discipline.",
    conceptQuestions: [
      "Why do residential NAT routers block direct peer-to-peer UDP, and how do EOS/Steam Relays solve it?",
      "Why do cloud dedicated Unreal servers compile for headless Linux with `-nullrhi`?",
      "When is a $0 Listen-Server Relay architecture vastly superior to cloud Dedicated Servers for a solo/indie game?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Online Services & Telemetry Milestone — verified via In-App Technical Rubric.",
    },
  },
  {
    id: "S3-06",
    stageId: "S3",
    track: "technical",
    order: 307,
    chapterLabel: "Studio 6",
    title: "Principal Technical Direction, AI-Era Production Pipelines & CI/CD",
    pillar: "Technical Direction",
    summary:
      "Bring all three stages together at Principal Architect level: hard Day-1 millisecond & VRAM budgets, automated `RunUAT BuildCookRun` CI/CD, Shared DDC, IoStore delta patching, and building durable solo-to-studio IP in the AI era.",
    lessons: [
      {
        id: "craft",
        kind: "craft",
        label: "1. Production Scale",
        title: "Optimizing Niagara & Performant Worlds at Scale (Unreal Fest 2025)",
        creator: "Unreal Engine Official",
        youtubeVideoId: "71c5yv-XeY8",
        startSec: 0,
        endSec: null,
        whyItMatters: "Real AAA production budgeting mindset: setting hard constraints early so ambitious worlds actually ship at locked 60 FPS.",
      },
    ],
    masteryGuide: [
      {
        heading: "The Principal Mindset: Directing Systems, Hardware, Story & AI as One Instrument",
        prose: [
          "By completing Stages 1, 2, and 3, you are no longer someone hoping a tutorial solves your next bug — you understand the complete vertical stack from 64-byte CPU cache lines and DX12 RDG shaders up through Unreal C++ source internals, server-authoritative netcode, human character psychology, and UE 5.8 MCP AI orchestration.",
          "A Principal Technical Director wins by enforcing clarity before chaos begins: setting non-negotiable frame and VRAM budgets on Day 1 (e.g., Game <= 6ms, GPU Lighting <= 4ms, VFX <= 1.5ms, VRAM <= 6 GB), automating nightly `RunUAT BuildCookRun` packaging so a playable `.exe` always exists, sharing Derived Data Cache so iteration stays instant, and ruthlessly cutting features that do not serve the game's core emotional verb. In an AI-saturated future flooded with generic disposable slop, a creator who unites deep technical engineering with authentic human storytelling is genuinely unstoppable.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Nightly build-log triage, automated asset budget linting via custom MCP scripts, and test-case generation.",
      humanMustOwn: "Creative taste, vertical-slice greenlight/kill decisions, Day-1 hardware budgets, commercial IP positioning, and shipping on schedule.",
      auditChecklist: [
        "Set explicit CPU/GPU millisecond and VRAM budgets before full production starts.",
        "Automate packaging via `RunUAT BuildCookRun` so a broken build is caught the same day.",
        "Use IoStore chunking so post-launch Steam patches stay small and fast for players.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "BuildGraph CI/CD, Shared DDC & IoStore Delta Patching",
      title: "Studio Build Infrastructure That Keeps Iteration Instant at Scale",
      explanation:
        "Automated `RunUAT` packaging + Shared DDC + IoStore container alignment eliminate wasted hours and keep Steam update patches tiny.",
      keyMechanics: [
        "Upfront frame/VRAM budgets prevent death-march optimization right before launch.",
        "`RunUAT BuildCookRun` scripts full unattended Windows/Steam builds.",
        "IoStore chunk alignment keeps Steam binary delta patches small instead of forcing multi-GB redownloads.",
      ],
      bottleneckRule:
        "A tight, emotionally unforgettable, locked-60-FPS game that SHIPS beats an endless unfinished 'dream game' every single time.",
    },
    verificationTaskTitle: "Publish Your Capstone Technical Direction & Commercial IP Charter",
    verificationTaskInstructions:
      "Author your master Technical Direction Charter for your flagship UE 5.8 game: CPU/GPU/VRAM budgets, automated `RunUAT BuildCookRun` command, AI-direction guardrails, Vertical Slice gate criteria, and commercial shipping timeline.",
    verificationRubric:
      "Studio-grade Principal Technical Direction Charter uniting hardware budgets, UE 5.8 architecture, emotional story hook, AI leverage, and realistic shipping execution.",
    conceptQuestions: [
      "How do upfront CPU/GPU millisecond and VRAM budgets prevent last-minute shipping disasters?",
      "What does `RunUAT BuildCookRun` automate in a solo or studio production pipeline?",
      "Why does combining deep technical/hardware mastery with authentic human storytelling create an enduring moat in the 2026–2029 AI era?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Capstone Principal Technical Direction Milestone — verified via In-App Rubric.",
    },
  },
];
