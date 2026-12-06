import type { MoneyActionType, MoneyStage, MoneyStreamId } from "@/types/domain";

export interface ProjectStageDef {
  id: "idea" | "script" | "produce" | "published";
  label: string;
}

export interface ProjectBlueprintItem {
  id: string;
  title: string;
  microFirstStep: string;
  actionType: MoneyActionType;
  whyNeeded: string;
}

export interface ProjectCatalogEntry {
  id: MoneyStreamId;
  /** Strictly clean project name — NO taglines */
  name: string;
  folderName: string;
  stages: ProjectStageDef[];
  placeholderTask: string;
  placeholderMicroStep: string;
  blueprints: ProjectBlueprintItem[];
}

export const PROJECT_CATALOG: ProjectCatalogEntry[] = [
  {
    id: "brain-os-social",
    name: "Brain OS",
    folderName: "Brain OS",
    stages: [
      { id: "idea", label: "Backlog / Idea" },
      { id: "script", label: "Build / Script" },
      { id: "produce", label: "Verify / Produce" },
      { id: "published", label: "Shipped (MSU)" },
    ],
    placeholderTask: "e.g., Ship 12-Product Left Sidebar or publish vault Reel",
    placeholderMicroStep: "e.g., Open Brain OS repo and list the 12 sidebar items",
    blueprints: [
      {
        id: "bos-prod01-sidebar",
        title: "PROD-01-EXPANSION: Remove Product 02 & Ship 12-Product Floating Left Sidebar",
        microFirstStep: "Open components/Navbar.tsx and remove the Course Studio Product 02 button.",
        actionType: "builder",
        whyNeeded: "Locks storefront cleanly to Product 01 (₹999) while showing the 12-product roadmap.",
      },
      {
        id: "bos-sec-vault-bundle",
        title: "SEC-NEW-01: Bundle BrainOS-Master-Vault.zip in Vercel /api/download Trace",
        microFirstStep: "Open next.config.mjs and add outputFileTracingIncludes for storage/protected/**/*.",
        actionType: "earner",
        whyNeeded: "Critical P0 blocker: prevents paying customers from hitting HTTP 404 on download.",
      },
      {
        id: "bos-sec-webhook-order",
        title: "SEC-NEW-02 & 03: Fix Webhook Deduplication & Fail-Closed Production Writes",
        microFirstStep: "Open app/api/checkout/webhook/route.ts and locate where event status is saved.",
        actionType: "earner",
        whyNeeded: "Prevents silent fulfillment abandonment on retries and removes ephemeral memory fallbacks.",
      },
      {
        id: "bos-sec-discount-hmac",
        title: "SEC-NEW-04..06: Signed HMAC Offer Tokens, Isolated Payment Link Orders & Admin Revocation",
        microFirstStep: "Open lib/pricingServer.ts and remove raw unverified client discountInput acceptance.",
        actionType: "earner",
        whyNeeded: "Stops ₹149 discount bypass, order_direct entitlement collisions, and stale admin JWTs.",
      },
      {
        id: "bos-ig-reel-vault",
        title: "Link @brainos.site via IG Mobile & Publish 361-Node Obsidian Graph Reel",
        microFirstStep: "Open Instagram on phone -> Edit Profile -> Page -> link Brain Os Facebook Page.",
        actionType: "earner",
        whyNeeded: "Drives organic daily traffic directly to the ₹999 Razorpay checkout on brainos.site.",
      },
    ],
  },
  {
    id: "nestofpicks",
    name: "Nest of Picks",
    folderName: "nestofpicks",
    stages: [
      { id: "idea", label: "Backlog" },
      { id: "script", label: "Setup / Spec" },
      { id: "produce", label: "Launch / Test" },
      { id: "published", label: "Live (MSU)" },
    ],
    placeholderTask: "e.g., Map Qikink 240 GSM SKUs or publish PICK #01 reel",
    placeholderMicroStep: "e.g., Open Qikink dashboard and copy the first Live SKU",
    blueprints: [
      {
        id: "nop-golive-secrets",
        title: "60-Min Morning Go-Live: Secrets, Stealth Admin Slug, Live Firestore & Resend DNS",
        microFirstStep: "Generate SESSION_SECRET, CRON_SECRET, and ADMIN_PORTAL_SLUG in PowerShell.",
        actionType: "earner",
        whyNeeded: "Flips Nest of Picks from mock mode to live production on Vercel bom1.",
      },
      {
        id: "nop-qikink-razorpay",
        title: "Wire Live Razorpay Keys + Qikink 240/320 GSM SKUs & 48h Settlement Hold",
        microFirstStep: "Open Razorpay Dashboard -> Webhooks and register /api/webhooks/razorpay.",
        actionType: "earner",
        whyNeeded: "Enables zero-capital fulfillment with 48-hour settlement protection before POD dispatch.",
      },
      {
        id: "nop-live-smoke-test",
        title: "Merge dev -> main & Run ₹1–₹10 Live Order + /track Smoke Test",
        microFirstStep: "Open /<ADMIN_PORTAL_SLUG>/system and verify all service badges show GREEN.",
        actionType: "earner",
        whyNeeded: "Verifies real checkout, 48h hold queue, and customer tracking end-to-end.",
      },
      {
        id: "nop-pick01-social",
        title: "PICK #01 Drop & Activate 6-Platform Social Hub (Firebase Storage + OAuth Vault)",
        microFirstStep: "Generate SOCIAL_ENCRYPTION_KEY and enable Firebase Storage in asia-south1.",
        actionType: "earner",
        whyNeeded: "Launches the first Quiet-Hour numbered Pick and automated multi-platform reels.",
      },
    ],
  },
  {
    id: "automation",
    name: "Automation",
    folderName: "automation",
    stages: [
      { id: "idea", label: "Research" },
      { id: "script", label: "Script" },
      { id: "produce", label: "Render / Audio" },
      { id: "published", label: "Published (MSU)" },
    ],
    placeholderTask: "e.g., Render 9:16 deep-dive short or upgrade Remotion scene",
    placeholderMicroStep: "e.g., Pick 1 viral topic and write the 1.5s opening hook",
    blueprints: [
      {
        id: "auto-remotion-upgrade",
        title: "Replace HTML/Chrome Slide Scenes with Remotion + 2.5D Parallax Kinetic Captions",
        microFirstStep: "Open automation/remotion-engine/src/scenes/ShortComposition.tsx and run a 15s test render.",
        actionType: "builder",
        whyNeeded: "Solves the sterile slide-deck aesthetic while staying inside RTX 3050 4GB VRAM / 75°C thermal cap.",
      },
      {
        id: "auto-faceless-batch",
        title: "Produce & Publish 3 Faceless Shorts Across 6-Style Pipeline (Kokoro + Whisper)",
        microFirstStep: "Choose 1 topic slug (YYYY-MM-DD_slug) and draft a 95-word 35s script.",
        actionType: "earner",
        whyNeeded: "Converts the local 6-style engine (deep-dive, night-file, paper-atlas, etc.) into real audience growth.",
      },
      {
        id: "auto-publish-api",
        title: "Wire Unattended YouTube Data API v3 + IG Graph API + Cloudflare R2 Uploader",
        microFirstStep: "Verify R2 bucket public URL + YouTube OAuth refresh token in workspace .env.local.",
        actionType: "builder",
        whyNeeded: "Eliminates manual export/upload friction for daily Shorts and Reels publishing.",
      },
    ],
  },
  {
    id: "ursabastin",
    name: "Ursabastin",
    folderName: "ursabastin",
    stages: [
      { id: "idea", label: "Backlog" },
      { id: "script", label: "Copy / Data" },
      { id: "produce", label: "Build / QA" },
      { id: "published", label: "Live (MSU)" },
    ],
    placeholderTask: "e.g., Add AxisOS & Nest of Picks to portfolio projects.ts",
    placeholderMicroStep: "e.g., Open ursabastin/src/data/projects.ts and add next entry",
    blueprints: [
      {
        id: "ursa-update-projects",
        title: "Update src/data/projects.ts With All Shipped Systems & Replace 'logs' Placeholder",
        microFirstStep: "Open ursabastin/src/data/projects.ts and list Nest of Picks, AxisOS, Automation, ELEC.",
        actionType: "earner",
        whyNeeded: "Turns ursabastin.me into an accurate, high-authority showcase for clients and collaborators.",
      },
      {
        id: "ursa-proof-deploy",
        title: "Curate Commercial Proof Metrics & Deploy Custom Domain ursabastin.me",
        microFirstStep: "Run npm run build in ursabastin and check public/proof/ assets render cleanly.",
        actionType: "earner",
        whyNeeded: "Ensures live DNS, fast 60fps static performance, and working inbound contact relay.",
      },
    ],
  },
  {
    id: "omniflow-pro",
    name: "OmniFlow PRO",
    folderName: "universal-download",
    stages: [
      { id: "idea", label: "Backlog" },
      { id: "script", label: "Build / Fix" },
      { id: "produce", label: "Package / Demo" },
      { id: "published", label: "Shipped (MSU)" },
    ],
    placeholderTask: "e.g., Package standalone Windows .exe release",
    placeholderMicroStep: "e.g., Run python test_engine.py inside universal-download",
    blueprints: [
      {
        id: "omni-standalone-exe",
        title: "Package Standalone Windows Installer (Zero Python Setup Required for End Users)",
        microFirstStep: "Run test_engine.py to verify all 11 downloader + converter suites pass first.",
        actionType: "builder",
        whyNeeded: "Makes OmniFlow PRO distributable to non-technical buyers and creators in 1 click.",
      },
      {
        id: "omni-release-funnel",
        title: "Record 45s Demo Reel & Publish Download / Lead-Magnet Release Page",
        microFirstStep: "Capture a 15s screen clip converting a video + AI-renaming a YouTube download.",
        actionType: "earner",
        whyNeeded: "Turns OmniFlow PRO into a live portfolio magnet or paid utility download.",
      },
    ],
  },
  {
    id: "side-hustle",
    name: "Side Hustle",
    folderName: "Side Hustle",
    stages: [
      { id: "idea", label: "Clip / Idea" },
      { id: "script", label: "Hook / Edit" },
      { id: "produce", label: "Subtitles / QA" },
      { id: "published", label: "Posted (MSU)" },
    ],
    placeholderTask: "e.g., Cut 22s BGMI clutch short with 1.5s hook & seamless loop",
    placeholderMicroStep: "e.g., Pick 1 clutch clip and trim the first 1.5s to instant action",
    blueprints: [
      {
        id: "sh-high-retention-short",
        title: "Cut & Publish 22s BGMI Clutch/IGL Short (1.5s Hook, 2s Cuts, Dynamic Captions)",
        microFirstStep: "Select 1 gameplay recording and isolate the 1.5-second in-media-res opening.",
        actionType: "earner",
        whyNeeded: "Targets VSA >= 75% and APV >= 100% to build the 4-tier creator monetization moat.",
      },
      {
        id: "sh-scrim-ladder",
        title: "Register T3 Discord Scrim Slot & Log Weekly Squad Placement Points",
        microFirstStep: "Open competitive Discord (Villager / Upthrust / LiFe) and submit today's slot form.",
        actionType: "builder",
        whyNeeded: "Generates authentic high-stakes IGL footage and T3 -> T2 progression proof.",
      },
      {
        id: "sh-sponsor-kit",
        title: "Build 1-Page Creator Media Kit for Gaming Hardware & Brand Integrations",
        microFirstStep: "Write channel reach metrics, retention screenshots, and contact email into a 1-page doc.",
        actionType: "earner",
        whyNeeded: "Unlocks Tier 3 direct sponsor deals decoupled from volatile AdSense CPM.",
      },
    ],
  },
  {
    id: "elec",
    name: "ELEC",
    folderName: "elec_tracker",
    stages: [
      { id: "idea", label: "Backlog" },
      { id: "script", label: "Build / Audit" },
      { id: "produce", label: "Package" },
      { id: "published", label: "Shipped (MSU)" },
    ],
    placeholderTask: "e.g., Audit 21st-to-21st MSEDCL bill vs laptop UE 5.8 draw",
    placeholderMicroStep: "e.g., Run `elec monthly` and `elec apps --cycle` in terminal",
    blueprints: [
      {
        id: "elec-cycle-audit",
        title: "Verify 21st-to-21st MSEDCL LT-1 Marginal Cost Against Monthly Home Bill",
        microFirstStep: "Run `elec monthly` and compare standalone vs marginal slab totals.",
        actionType: "builder",
        whyNeeded: "Confirms true monthly rupee cost of heavy UE 5.8 & video rendering workloads.",
      },
      {
        id: "elec-public-showcase",
        title: "Polish Open-Source Release & Showcase ELEC on GitHub + ursabastin.me",
        microFirstStep: "Capture a crisp screenshot of the live `elec` 1 Hz dashboard for portfolio proof.",
        actionType: "earner",
        whyNeeded: "Demonstrates real low-level Windows hardware telemetry skill (Intel RAPL + NVML + SQLite WAL).",
      },
    ],
  },
];

export function getProjectById(id: MoneyStreamId): ProjectCatalogEntry {
  return PROJECT_CATALOG.find((p) => p.id === id) ?? PROJECT_CATALOG[0];
}

export function getProjectName(id: MoneyStreamId): string {
  return getProjectById(id).name;
}

/**
 * Normalizes legacy 3-stage NestOfPicks tasks (`todo`, `in_progress`, `done`)
 * onto the unified 4-stage pipeline columns cleanly without losing existing Firestore data.
 */
export function normalizeMoneyStage(stage: MoneyStage): "idea" | "script" | "produce" | "published" {
  switch (stage) {
    case "todo":
    case "idea":
      return "idea";
    case "script":
      return "script";
    case "in_progress":
    case "produce":
      return "produce";
    case "done":
    case "published":
      return "published";
  }
}

export function getNextMoneyStage(stage: MoneyStage): "idea" | "script" | "produce" | "published" {
  const norm = normalizeMoneyStage(stage);
  const order: Array<"idea" | "script" | "produce" | "published"> = [
    "idea",
    "script",
    "produce",
    "published",
  ];
  const idx = order.indexOf(norm);
  return order[Math.min(order.length - 1, idx + 1)];
}
