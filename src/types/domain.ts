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

export interface DailyTask {
  id: string;
  title: string;
  requestedBy: string;
  notes?: string;
  dueAt: string; // ISO string
  status: DailyTaskStatus;
  missedReason?: string;
  signedAt?: string;
  completedAt?: string;
  createdAt: string;
}

export type MoneyStreamId = "brain-os-social" | "nestofpicks";

export type BrainOsStage = "idea" | "script" | "produce" | "published";
export type NestOfPicksStage = "todo" | "in_progress" | "done";
export type MoneyStage = BrainOsStage | NestOfPicksStage;
export type MoneyActionType = "earner" | "builder";

export interface MoneyTask {
  id: string;
  streamId: MoneyStreamId;
  title: string;
  microFirstStep: string; // <= 2 minute physical action
  stage: MoneyStage;
  actionType: MoneyActionType;
  subSteps?: string[];
  ignitionMinutesCompleted: number;
  dueAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type LearningLevelId = "L0" | "L1" | "L2" | "L3" | "L4" | "L5" | "L6";
export type ModuleStatus = "locked" | "watching" | "verifying" | "verified";

export interface LocalCheckSpec {
  requiresUe58: boolean;
  requiredProjectPattern?: string; // e.g., "*.uproject"
  requiredAssetPatterns?: string[]; // e.g., ["Content/**/*.umap"]
  requiresPackagedExe?: boolean;
  description: string;
}

export interface LearningModule {
  id: string;
  levelId: LearningLevelId;
  order: number;
  title: string;
  pillar: string;
  summary: string;
  youtubeVideoId: string;
  courseTitle: string;
  startSec: number;
  endSec: number;
  verificationTaskTitle: string;
  verificationTaskInstructions: string;
  verificationRubric: string;
  conceptQuestions: string[];
  localCheckSpec: LocalCheckSpec;
}

export interface LearningModuleProgress {
  moduleId: string;
  maxWatchedSec: number;
  watchPct: number;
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

export interface LearningLevel {
  id: LearningLevelId;
  order: number;
  title: string;
  subtitle: string;
  disciplineTags: string[];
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
  notes?: string;
  updatedAt: string;
}

export type NoteDomain = "money" | "gamedev" | "daily" | "general";

export interface QuickNote {
  id: string;
  title: string;
  contentMd: string;
  domain: NoteDomain;
  linkedModuleId?: string;
  videoTimestampSec?: number;
  createdAt: string;
  updatedAt: string;
}

export type ActiveTab = "today" | "money" | "learn" | "physical" | "notes" | "security";
