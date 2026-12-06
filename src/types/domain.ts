export type DevicePlatform = "desktop" | "mobile";

export interface OwnerProfile {
  uid: string;
  email: string;
  deviceRegistryLocked: boolean;
  maxTrustedDevices: number;
  ueProjectRootPath: string;
  ueDetectedVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrustedDevice {
  deviceId: string;
  label: string;
  platform: DevicePlatform;
  userAgent: string;
  approvedAt: string;
  lastSeenAt: string;
}

export type DailyTaskStatus = "pending" | "done" | "did_not_do";
export type DailyTaskPriority = "urgent" | "high" | "normal";
export type DailyTaskRecurrence = "none" | "daily";
export type DailyTaskCategory = "general" | "personal" | "family" | "errands" | "health";

export interface DailySubStep {
  id: string;
  label: string;
  done: boolean;
}

export interface DailyTask {
  id: string;
  title: string;
  requestedBy: string;
  notes?: string;
  dueAt: string; // ISO string
  status: DailyTaskStatus;
  priority?: DailyTaskPriority;
  category?: DailyTaskCategory;
  recurrence?: DailyTaskRecurrence;
  subSteps?: DailySubStep[];
  missedReason?: string;
  signedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export type MoneyStreamId =
  | "brain-os-social"
  | "nestofpicks"
  | "automation"
  | "ursabastin"
  | "omniflow-pro"
  | "side-hustle"
  | "elec";

export type BrainOsStage = "idea" | "script" | "produce" | "published";
export type NestOfPicksStage = "todo" | "in_progress" | "done";
export type MoneyStage = BrainOsStage | NestOfPicksStage;
export type MoneyActionType = "earner" | "builder";

export interface MoneyTask {
  id: string;
  streamId: MoneyStreamId;
  title: string;
  /** Detailed plan / explanation of what this professional task is about */
  description?: string;
  /** Optional clean project or client label (e.g. Brain OS, Nest of Picks, or custom) */
  projectLabel?: string;
  priority?: DailyTaskPriority;
  targetOutcome?: string;
  checklist?: DailySubStep[];
  microFirstStep: string; // <= 2 minute physical action
  stage: MoneyStage;
  actionType: MoneyActionType;
  subSteps?: string[];
  ignitionMinutesCompleted: number;
  revenueInr?: number;
  blueprintId?: string;
  /** Connected UE 5.8 Mastery Assignment lock fields (auto-created on module study completion, non-deletable) */
  lockedFromCurriculum?: boolean;
  sourceModuleId?: string;
  sourceStageId?: LearningStageId;
  sourceModuleSection?: string;
  dueAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type LearningStageId = "S1" | "S2" | "S3";
export type LearningTrackKind = "technical" | "narrative";
export type LessonKind = "craft" | "hardware" | "ai" | "narrative";
export type ModuleStatus = "locked" | "watching" | "verifying" | "verified";

export interface ModuleLesson {
  id: string;
  kind: LessonKind;
  label: string;
  title: string;
  creator: string;
  youtubeVideoId: string;
  startSec: number;
  /** null = full real YouTube video duration fetched dynamically from player.getDuration() */
  endSec: number | null;
  whyItMatters: string;
}

export interface MasteryGuideSection {
  heading: string;
  prose: string[];
  calloutLabel?: string;
  calloutBody?: string;
}

export interface AiDirectionProtocol {
  aiAutomates: string;
  humanMustOwn: string;
  auditChecklist: string[];
}

export interface HardwareDeepDive {
  subsystem: string;
  title: string;
  explanation: string;
  keyMechanics: string[];
  bottleneckRule: string;
}

export interface LocalCheckSpec {
  requiresUe58: boolean;
  requiredProjectPattern?: string;
  requiredAssetPatterns?: string[];
  requiresPackagedExe?: boolean;
  description: string;
}

export interface LearningStage {
  id: LearningStageId;
  order: number;
  badge: string;
  title: string;
  subtitle: string;
  outcome: string;
}

export interface LearningModule {
  id: string;
  stageId: LearningStageId;
  track: LearningTrackKind;
  order: number;
  chapterLabel: string;
  title: string;
  pillar: string;
  summary: string;
  /** Multi-lesson video stack: Core Craft + Dedicated Hardware + Dedicated AI-Era / Narrative */
  lessons: ModuleLesson[];
  /** Book-grade long-form prose handbook embedded inside the module */
  masteryGuide: MasteryGuideSection[];
  /** 2026-2029 AI-Era leverage & auditing protocol for this exact discipline */
  aiProtocol: AiDirectionProtocol;
  hardwareDeepDive: HardwareDeepDive;
  verificationTaskTitle: string;
  verificationTaskInstructions: string;
  verificationRubric: string;
  conceptQuestions: string[];
  localCheckSpec: LocalCheckSpec;
}

export interface LessonProgressRecord {
  maxWatchedSec: number;
  watchPct: number;
  completed: boolean;
  updatedAt: string;
}

export interface LearningModuleProgress {
  moduleId: string;
  /** Legacy single-video fields preserved for backward compatibility */
  maxWatchedSec: number;
  watchPct: number;
  /** Per-lesson anti-skip tracking across multi-lesson modules */
  lessons?: Record<string, LessonProgressRecord>;
  guideStudied?: boolean;
  status: ModuleStatus;
  startedAt: string;
  inAppPassed: boolean;
  localCheckPassed: boolean;
  lastAiScore?: number;
  lastAiFeedback?: string;
  localReceiptHash?: string;
  verifiedAt?: string;
  updatedAt: string;
}

export type TrainingMode = "calisthenics" | "gym";
export type DaySessionType = "calisthenics" | "gym" | "cycling" | "mobility" | "rest";

export interface PhysicalProfile {
  heightCm: number;
  startWeightKg: number;
  currentWeightKg: number;
  targetWeightKg: number;
  trainingMode: TrainingMode;
  gymStartedAt?: string;
  updatedAt: string;
}

export interface ExerciseSetLog {
  id: string;
  name: string;
  targetSets: number;
  targetReps: string;
  completedSets: number;
  repsDone?: string;
  weightKg?: number;
  completed: boolean;
  notes?: string;
}

export interface NutritionChecks {
  leanSurplusHit: boolean;
  proteinTargetHit: boolean;
  water3L: boolean;
  sleep7Plus: boolean;
}

export interface PhysicalActivityItem {
  id: string;
  label: string;
  minutes: number;
  completed: boolean;
}

export interface PhysicalDayLog {
  dateKey: string; // YYYY-MM-DD
  activities: PhysicalActivityItem[];
  energyScore: number; // 1..5
  sessionType?: DaySessionType;
  trainingModeUsed?: TrainingMode;
  exercises?: ExerciseSetLog[];
  cyclingMinutes?: number;
  cyclingKm?: number;
  cyclingCompleted?: boolean;
  weightKg?: number;
  caloriesLogged?: number;
  proteinLoggedG?: number;
  nutritionChecks?: NutritionChecks;
  notes?: string;
  updatedAt: string;
}

export type NoteDomain = "money" | "gamedev" | "daily" | "general";

export interface QuickNote {
  id: string;
  title: string;
  contentMd: string;
  domain: NoteDomain;
  /** Cloud-synced compressed JPEG data URL (<= ~200 KB) so images sync live between Desktop & Android */
  imageDataUrl?: string;
  linkedModuleId?: string;
  videoTimestampSec?: number;
  createdAt: string;
  updatedAt: string;
}

export type ActiveTab = "today" | "money" | "learn" | "physical" | "notes" | "security";
