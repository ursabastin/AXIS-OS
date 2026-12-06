# AxisOS v2.3

**Private, single-owner, offline-first Personal Execution, Body Recomposition & Unreal Engine 5.8 Mastery Operating System** — engineered for native **Windows Desktop** (Electron + NSIS Setup Wizard) and standalone **Android** (native AndroidX WebView APK) with live Cloud Firestore synchronization.

---

## Architecture Overview

```mermaid
flowchart LR
    Win["Windows Desktop\n(Electron Frameless App\n+ Direct UE 5.8 IPC)"] <--> FS["Cloud Firestore\n(Offline-First Cache\n+ Single-Owner Rules)"]
    And["Android App\n(AndroidX WebViewAssetLoader\n+ API 35 Insets & Rotation)"] <--> FS
    Win --> Auth["System-Browser Google OAuth\n(RFC 8252 Loopback Bridge)"]
    And --> AuthAnd["Native Google Sign-In"]
```

- **Pure Vite 6 + React 19 + TypeScript + Tailwind SPA** served locally in Electron on `http://localhost:47890` (~3ms cold boot, zero Node server dependencies) and bundled inside the Android APK via `WebViewAssetLoader` (`https://appassets.androidplatform.net`).
- **Frameless Custom Windows Titlebar & Locked App Frame:** Custom draggable AxisOS titlebar (`—`, `□`, `✕`), fixed sidebar/header/bottom-nav, and middle-pane-only scrolling on both Windows and Android.
- **Android API 35 Safe-Area & Rotation Native Bridge:** Dynamic `WindowInsets` padding (status bar, display cutout, navigation bar, IME) so UI never overlaps system chrome, plus native `window.axisAndroid` horizontal/vertical rotation and immersive cinema mode for video lessons.
- **Zero-Secret Public Repository:** Zero API keys, Firebase project IDs, or personal UIDs in source control. Automated `npm run security:scan` verifies every tracked file before commits.

---

## Core Modules

### 1. Daily To-Do & Non-Dismissable Accountability Gate (`Daily Tasks`)
- Isolated exclusively for everyday personal commitments (`General`, `Personal`, `Family`, `Errands`, `Health`).
- Fast capture with priority tiers (`Urgent`, `High`, `Normal`), 1-tap deadline presets (`+1h`, `+3h`, `Tonight 9PM`, `Tom 9AM`), **daily recurring anchors**, and inline sub-checklists.
- **Cheat-Proof Overdue Gate:** Tasks can be edited or deleted strictly before their deadline passes. Once overdue, a non-dismissable modal locks the app until you either **Execute Now** or sign an honest **"Did Not Do"** reason logged permanently in your **Completion Integrity Ledger**.

### 2. Professional 3-Section Execution Hub (`Task Hub`)
- Cleanly separated from personal chores into strictly **3 sections**:
  - **Planned Tasks:** Full title, detailed plan/explanation, meta block (optional Project/Tag, Priority, Target Date, Target Outcome, 2-Min First Step, Checklist).
  - **Running / Ongoing:** Active professional work with live checklists, **2-Minute Ignition Lock** (distraction-free 120s timer), and optional BYOK Gemini **Friction-Breaker**.
  - **Finished Tasks:** Completed archive with completion date, focus minutes, and optional `₹ INR` revenue tracking.
- **Connected UE 5.8 Course Assignments:** Completing a UE 5.8 module's videos and Mastery Guide automatically creates a **locked, non-deletable assignment** in `Planned Tasks` tagged with exact Stage, Module, Section, and hands-on instructions — and automatically moves it to `Finished Tasks` once verified.

### 3. UE 5.8.4 Complete Mastery Academy (3 Stages • 30 Modules • 48 Uncut Videos)
- **Strict Sequential Progression:** Only `S1-01` starts unlocked; every subsequent module across all 3 stages unlocks strictly one-by-one upon verified completion:
  - **Stage 1 — Game Creator (17 Modules):** Ground-up UE 5.8 foundations, Blueprints, Unreal C++ & Data-Oriented CPU cache design, Level Design, Materials/Lumen, Blender→UE5 + AI 3D auditing, Control Rig/ML Deformer, Niagara VFX, MetaSounds/Audio DSP hardware, UMG/Game Feel, StateTree AI/Profiling, Windows `.exe` packaging/PSO caching, plus 3 dedicated **Interactive Storytelling, Character Psychology & 5 Genre Story Playbook** modules (`S1-N1`–`S1-N3`).
  - **Stage 2 — Engine Source (6 Modules):** Compiling UE 5.8 from GitHub C++ source, `UObject`/GC/`FMallocBinned2`, multi-core `UE::Tasks`/TaskGraph, custom Slate & Unreal MCP AI tools, RHI/RDG/HLSL shaders, and Chaos Physics/fork maintenance.
  - **Stage 3 — Studio Scale (7 Modules):** Server-authoritative UDP multiplayer, Gameplay Ability System (GAS), PCG & World Partition, Systemic Narrative + Guardrailed AI NPCs (`S3-N4`), APU/console scaling, EOS/NAT relays, and Principal Technical Direction/CI-CD.
- **Distraction-Free `1×` Strict Video Player:**
  - Hard-locked to **`1×` speed** (no speed button, watchdog resets any rate override) with strict no-skip-forward enforcement and dynamic real video duration detection (`endSec: null`).
  - Masks YouTube Share, Watch Later, title, pause-screen recommendations, and YouTube watermark overlays on both Desktop and Mobile.
  - Persistent **Min / Expand (Theater) / Max (Full-Screen Focus) / Mobile Rotate** window controls that never reload playback, plus timestamp-pinned notes.
- **Dual Verification Gate:** Verification stays hidden while studying; once all module videos (≥95% each) and the embedded book-grade **Mastery Guide** (Prose + Hardware Deep-Dive + 2026–2029 AI Audit Protocol) are finished, hands-on verification unlocks (local Windows UE 5.8 project file inspection + In-App screenshot/concept check) and auto-queues the assignment in **Task Hub**.

### 4. Physical Strength, Body Recomposition & Analytics (`Physical`)
- **Lean-Strength System:** Personalized body recomposition engine with editable height, weight history, staged milestones, and dynamic clean-surplus calorie & protein (`2.0 g/kg`) targets.
- **7-Day Split:** **3 days Strength** (Calisthenics A/B/C) + **2 days Morning Cycling** (Zone 2 duration & km tracking) + **1 Active Mobility day** + **1 Full Rest & Weigh-In day** (swappable any day).
- **1-Click "Gym is Starting" Switch:** Cloud-synced mode toggle that upgrades Mon/Wed/Fri into a **3-Day Compound Progressive Overload Gym Program** with per-exercise working weight (`kg`) logging across Windows and Android without losing historical logs.
- **Dedicated Analytics Sub-Page:** Tracks Hit vs. Miss rates across all 5 growth pillars (**Exercise/Cycling**, **Clean Calorie Surplus**, **Protein**, **Hydration 3.0 L**, **Deep Recovery Sleep 7.5h+**) with a day-by-day compliance matrix and an honest **Growth Timeline Stretch Forecast** showing how missed fuel/recovery delays target weight even when workouts are completed.

### 5. Quick Notes & Cloud-Synced Image Captures (`Quick Notes`)
- Markdown notes tagged by domain (`UE 5.8`, `Task Hub`, `Daily`, `General`) and timestamp-linked lesson pins (`S1-01 @ 14:22`).
- **PC ↔ Android Image Capture:** Upload images or paste screenshots (`Ctrl+V`) with Title and Description; automatic client-side JPEG compression syncs cleanly across Desktop and Mobile via Firestore with fullscreen lightbox preview.

### 6. Security & Trusted Devices (`Security & Devices`)
- Single verified Google UID lock enforced in Cloud Firestore Rules (`firestore.rules.template`).
- 2-device Trusted Device Registry (PC + Phone) with registry lock switch and local-only BYOK Gemini API key storage.

---

## Development & Build Commands

```powershell
npm install              # Install dependencies
npm run typecheck        # TypeScript strict check
npm run test             # Vitest unit test suite (28 tests across 6 suites)
npm run lint             # ESLint verification
npm run security:scan    # Zero-secret audit across all tracked Git files

npm run dev              # Local Vite dev server
npm run build:win        # Build Vite + Windows NSIS Setup Wizard (dist-desktop/)
npm run build:android    # Build Vite + sync Android assets + assemble APK
```

See [SETUP.md](./SETUP.md) for zero-secret Firebase configuration, Firestore Rules deployment, and first-run setup.
