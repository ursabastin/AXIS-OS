import type {
  DaySessionType,
  ExerciseSetLog,
  NutritionChecks,
  PhysicalProfile,
  TrainingMode,
} from "@/types/domain";

export const DEFAULT_PHYSICAL_PROFILE: PhysicalProfile = {
  heightCm: 172,
  startWeightKg: 48,
  currentWeightKg: 48,
  targetWeightKg: 62,
  trainingMode: "calisthenics",
  updatedAt: new Date(0).toISOString(),
};

export const DEFAULT_NUTRITION_CHECKS: NutritionChecks = {
  leanSurplusHit: false,
  proteinTargetHit: false,
  water3L: false,
  sleep7Plus: false,
};

export interface ExerciseTemplate {
  id: string;
  name: string;
  targetSets: number;
  targetReps: string;
  cue: string;
}

export interface DayPlanTemplate {
  dayIndex: number; // 0 = Sun, 1 = Mon, ... 6 = Sat (matches JS Date.getDay())
  shortDay: string;
  dayName: string;
  sessionType: DaySessionType;
  title: string;
  focus: string;
  targetMinutes: number;
  exercises: ExerciseTemplate[];
  cyclingTargetKm?: number;
}

export const CALISTHENICS_WEEKLY_PLAN: DayPlanTemplate[] = [
  {
    dayIndex: 1,
    shortDay: "Mon",
    dayName: "Monday",
    sessionType: "calisthenics",
    title: "Calisthenics A — Push & Core Strength",
    focus: "Chest, shoulders, triceps & hollow-body tension (clean strict reps, slow eccentric).",
    targetMinutes: 45,
    exercises: [
      { id: "cal-a-pushups", name: "Strict / Decline Push-ups", targetSets: 4, targetReps: "8–12", cue: "2s lower, chest touches floor, zero sagging hips." },
      { id: "cal-a-pike", name: "Pike Push-ups (Shoulders)", targetSets: 3, targetReps: "8–10", cue: "Head forward of hands in a tripod, lock out tall." },
      { id: "cal-a-dips", name: "Parallel Bar / Bench Dips", targetSets: 3, targetReps: "8–12", cue: "Lean slightly forward, 90° elbow bend, controlled." },
      { id: "cal-a-diamond", name: "Diamond / Close-Grip Push-ups", targetSets: 3, targetReps: "8–10", cue: "Elbows tucked close to ribs for tricep mass." },
      { id: "cal-a-hollow", name: "Hollow Body Hold", targetSets: 3, targetReps: "35–45s", cue: "Lower back glued to floor; builds steel core frame." },
    ],
  },
  {
    dayIndex: 2,
    shortDay: "Tue",
    dayName: "Tuesday",
    sessionType: "cycling",
    title: "Morning Cycling — Zone 2 Base",
    focus: "Brisk morning aerobic ride (conversational pace). Boosts stamina & appetite without burning lean muscle.",
    targetMinutes: 35,
    cyclingTargetKm: 10,
    exercises: [],
  },
  {
    dayIndex: 3,
    shortDay: "Wed",
    dayName: "Wednesday",
    sessionType: "calisthenics",
    title: "Calisthenics B — Pull & Back Frame",
    focus: "Lat width, upper back posture, grip & biceps for an athletic V-taper frame.",
    targetMinutes: 45,
    exercises: [
      { id: "cal-b-pullups", name: "Pull-ups / Slow 5s Negatives", targetSets: 4, targetReps: "5–8", cue: "Chest to bar; if <5 reps, do slow 5-second lowers." },
      { id: "cal-b-rows", name: "Inverted Bodyweight Rows", targetSets: 4, targetReps: "10–12", cue: "Squeeze shoulder blades together for 1s at top." },
      { id: "cal-b-chinups", name: "Underhand Chin-ups / Hold", targetSets: 3, targetReps: "6–8", cue: "Full stretch at bottom, drive elbows down." },
      { id: "cal-b-deadhang", name: "Active Scapular Dead Hang", targetSets: 3, targetReps: "35–45s", cue: "Decompresses spine and thickens forearm/grip strength." },
      { id: "cal-b-kneeraise", name: "Hanging Knee / Leg Raises", targetSets: 3, targetReps: "10–12", cue: "Curl pelvis upward; no swinging momentum." },
    ],
  },
  {
    dayIndex: 4,
    shortDay: "Thu",
    dayName: "Thursday",
    sessionType: "mobility",
    title: "Active Recovery & Posture Mobility",
    focus: "Undo desk-coding stiffness so shoulders, hips & thoracic spine stay injury-free.",
    targetMinutes: 20,
    exercises: [
      { id: "mob-thoracic", name: "Thoracic Openers & Wall Slides", targetSets: 2, targetReps: "12", cue: "Counteracts laptop rounding." },
      { id: "mob-hips", name: "90/90 Hip Switches & Couch Stretch", targetSets: 2, targetReps: "60s/side", cue: "Opens hip flexors tight from sitting & cycling." },
      { id: "mob-walk", name: "Easy Sunlight Walk", targetSets: 1, targetReps: "15 min", cue: "Light blood flow for muscle recovery." },
    ],
  },
  {
    dayIndex: 5,
    shortDay: "Fri",
    dayName: "Friday",
    sessionType: "calisthenics",
    title: "Calisthenics C — Legs & Full-Body Power",
    focus: "Single-leg strength & posterior chain drive (essential hormonal trigger for clean lean mass).",
    targetMinutes: 45,
    exercises: [
      { id: "cal-c-bulgarian", name: "Bulgarian Split Squats", targetSets: 4, targetReps: "10/leg", cue: "Rear foot elevated, torso upright, explode up." },
      { id: "cal-c-squats", name: "Tempo Deep Squats (3s down)", targetSets: 4, targetReps: "15", cue: "Full depth; add backpack load once 15 feels easy." },
      { id: "cal-c-bridges", name: "Single-Leg Glute Bridges", targetSets: 3, targetReps: "12/leg", cue: "2-second squeeze at top for strong glutes/hamstrings." },
      { id: "cal-c-calves", name: "Single-Leg Elevated Calf Raises", targetSets: 4, targetReps: "15/leg", cue: "Full bottom stretch + 1s top pause." },
      { id: "cal-c-plank", name: "Plank Shoulder Taps", targetSets: 3, targetReps: "40s", cue: "Zero hip sway; locks anti-rotation core." },
    ],
  },
  {
    dayIndex: 6,
    shortDay: "Sat",
    dayName: "Saturday",
    sessionType: "cycling",
    title: "Morning Cycling — Cadence & Stamina",
    focus: "Steady morning ride + 5 min hamstring/quad cooldown stretch.",
    targetMinutes: 40,
    cyclingTargetKm: 12,
    exercises: [],
  },
  {
    dayIndex: 0,
    shortDay: "Sun",
    dayName: "Sunday",
    sessionType: "rest",
    title: "Full Rest & Morning Fasted Weigh-In",
    focus: "Muscle grows during rest. Step on the scale after waking and log today's weight to the cloud.",
    targetMinutes: 10,
    exercises: [],
  },
];

export const GYM_WEEKLY_PLAN: DayPlanTemplate[] = [
  {
    dayIndex: 1,
    shortDay: "Mon",
    dayName: "Monday",
    sessionType: "gym",
    title: "Gym Day A — Push & Quads Compound",
    focus: "Progressive overload on compounds. Add +1 rep or +2.5 kg whenever top rep range feels clean.",
    targetMinutes: 55,
    exercises: [
      { id: "gym-a-squat", name: "Barbell Back Squat / Goblet Squat", targetSets: 4, targetReps: "6–8", cue: "Brace core, full depth, track exact kg every week." },
      { id: "gym-a-incline", name: "Incline Dumbbell Bench Press", targetSets: 4, targetReps: "8–10", cue: "30° bench builds clean upper-chest density." },
      { id: "gym-a-ohp", name: "Seated Dumbbell Overhead Press", targetSets: 3, targetReps: "8–10", cue: "Full stretch at ear level, don't arch lower back." },
      { id: "gym-a-laterals", name: "Dumbbell / Cable Lateral Raises", targetSets: 4, targetReps: "12–15", cue: "Lead with elbows for wide, athletic shoulders." },
      { id: "gym-a-triceps", name: "Cable Tricep Rope Pushdowns", targetSets: 3, targetReps: "10–12", cue: "Pin elbows to ribs, split rope at lockout." },
    ],
  },
  {
    dayIndex: 2,
    shortDay: "Tue",
    dayName: "Tuesday",
    sessionType: "cycling",
    title: "Morning Cycling — Zone 2 Recovery Ride",
    focus: "25–35 min smooth morning ride. Protects leg hypertrophy while keeping body fat lean.",
    targetMinutes: 30,
    cyclingTargetKm: 9,
    exercises: [],
  },
  {
    dayIndex: 3,
    shortDay: "Wed",
    dayName: "Wednesday",
    sessionType: "gym",
    title: "Gym Day B — Pull & Posterior Chain",
    focus: "Back thickness, lats, hamstrings & arms. Log exact working weight in kg.",
    targetMinutes: 55,
    exercises: [
      { id: "gym-b-latpull", name: "Lat Pulldown / Weighted Pull-ups", targetSets: 4, targetReps: "8–10", cue: "Drive elbows to pockets, slight chest lift." },
      { id: "gym-b-rdl", name: "Romanian Deadlift (RDL)", targetSets: 4, targetReps: "8–10", cue: "Hinge hips back, deep hamstring stretch, flat back." },
      { id: "gym-b-row", name: "Seated Cable / Chest-Supported Row", targetSets: 4, targetReps: "10–12", cue: "Pause 1s at sternum; zero lower-back jerking." },
      { id: "gym-b-facepull", name: "Rope Face Pulls", targetSets: 3, targetReps: "15", cue: "External rotation at top for bullet-proof shoulders." },
      { id: "gym-b-curls", name: "Incline Dumbbell Bicep Curls", targetSets: 3, targetReps: "10–12", cue: "Full stretch at bottom, controlled tempo." },
    ],
  },
  {
    dayIndex: 4,
    shortDay: "Thu",
    dayName: "Thursday",
    sessionType: "mobility",
    title: "Active Recovery & Mobility",
    focus: "Keep joints supple between heavy compound gym days.",
    targetMinutes: 20,
    exercises: [
      { id: "gym-mob-1", name: "Shoulder Dislocates & Thoracic Foam Roll", targetSets: 2, targetReps: "12", cue: "Protects overhead & bench press mechanics." },
      { id: "gym-mob-2", name: "Hip Flexor & Hamstring Dynamic Flow", targetSets: 2, targetReps: "60s/side", cue: "Restores squat & RDL range of motion." },
      { id: "gym-mob-3", name: "Sunlight Walk", targetSets: 1, targetReps: "15 min", cue: "Aids clean nutrient partitioning." },
    ],
  },
  {
    dayIndex: 5,
    shortDay: "Fri",
    dayName: "Friday",
    sessionType: "gym",
    title: "Gym Day C — Full-Body Strength & Definition",
    focus: "Second weekly stimulus for chest, legs, upper back & core for rapid lean muscle growth.",
    targetMinutes: 55,
    exercises: [
      { id: "gym-c-bench", name: "Flat Barbell / Dumbbell Bench Press", targetSets: 4, targetReps: "6–8", cue: "Retract shoulder blades, controlled touch, explosive drive." },
      { id: "gym-c-legpress", name: "Leg Press / Dumbbell Bulgarian Split Squat", targetSets: 4, targetReps: "10", cue: "Deep knee flexion without lower back lifting." },
      { id: "gym-c-backext", name: "Weighted Back Extension / Hip Thrust", targetSets: 3, targetReps: "12", cue: "Builds dense glutes & spinal erectors." },
      { id: "gym-c-abs", name: "Cable Crunch / Hanging Leg Raises", targetSets: 3, targetReps: "12–15", cue: "Weighted abs stay visible even as you gain clean weight." },
      { id: "gym-c-calves", name: "Standing Calf Raises", targetSets: 4, targetReps: "15", cue: "Full pause at bottom stretch." },
    ],
  },
  {
    dayIndex: 6,
    shortDay: "Sat",
    dayName: "Saturday",
    sessionType: "cycling",
    title: "Morning Cycling — Endurance & Heart Health",
    focus: "30–40 min easy-to-moderate morning ride to keep conditioning crisp and waist tight.",
    targetMinutes: 35,
    cyclingTargetKm: 11,
    exercises: [],
  },
  {
    dayIndex: 0,
    shortDay: "Sun",
    dayName: "Sunday",
    sessionType: "rest",
    title: "Full Rest & Fasted Weigh-In",
    focus: "Log morning body weight & check weekly strength progression across Gym A/B/C.",
    targetMinutes: 10,
    exercises: [],
  },
];

export function getWeeklyPlanForMode(mode: TrainingMode): DayPlanTemplate[] {
  return mode === "gym" ? GYM_WEEKLY_PLAN : CALISTHENICS_WEEKLY_PLAN;
}

export function getDayPlanByDayIndex(mode: TrainingMode, dayIndex: number): DayPlanTemplate {
  const plan = getWeeklyPlanForMode(mode);
  return plan.find((d) => d.dayIndex === dayIndex) ?? plan[0];
}

export function buildExerciseLogsFromTemplate(plan: DayPlanTemplate): ExerciseSetLog[] {
  return plan.exercises.map((ex) => ({
    id: ex.id,
    name: ex.name,
    targetSets: ex.targetSets,
    targetReps: ex.targetReps,
    completedSets: 0,
    completed: false,
  }));
}

export interface WeightMilestone {
  label: string;
  weightKg: number;
  reached: boolean;
}

export interface BodyRecompMetrics {
  bmi: number;
  bmiStatus: string;
  kgRemaining: number;
  kgGained: number;
  progressPct: number;
  maintenanceKcal: number;
  cleanSurplusKcal: number;
  proteinTargetG: number;
  weeklyGainRangeKg: string;
  milestones: WeightMilestone[];
}

/**
 * Science-based lean-recomposition targets tailored to a lean frame (e.g., 48 kg / 172 cm)
 * building clean athletic strength (not fluffy, not skinny).
 */
export function computeBodyMetrics(profile: PhysicalProfile): BodyRecompMetrics {
  const heightM = Math.max(1.2, profile.heightCm / 100);
  const weight = Math.max(30, profile.currentWeightKg);
  const start = Math.max(30, profile.startWeightKg);
  const target = Math.max(start + 1, profile.targetWeightKg);

  const bmi = Number((weight / (heightM * heightM)).toFixed(1));
  let bmiStatus = "Healthy Athletic Range";
  if (bmi < 18.5) bmiStatus = "Underweight Frame — Clean Lean Surplus Needed";
  else if (bmi >= 25) bmiStatus = "Recomp / Maintenance Focus";

  const kgGained = Number((weight - start).toFixed(1));
  const kgRemaining = Number(Math.max(0, target - weight).toFixed(1));
  const totalDelta = Math.max(1, target - start);
  const progressPct = Math.min(100, Math.max(0, Math.round(((weight - start) / totalDelta) * 100)));

  // Mifflin-St Jeor baseline (~age 20-23 male lean active 5 days/week: 3 strength + 2 cycling)
  const bmr = 10 * weight + 6.25 * profile.heightCm - 5 * 21 + 5;
  const activityMultiplier = profile.trainingMode === "gym" ? 1.58 : 1.5;
  const maintenanceKcal = Math.round((bmr * activityMultiplier) / 25) * 25;
  // Controlled +300 kcal lean surplus (+350 in gym mode) to build clean muscle without fat fluff
  const surplus = profile.trainingMode === "gym" ? 350 : 300;
  const cleanSurplusKcal = maintenanceKcal + surplus;

  // 2.0 g/kg lean protein (minimum 96g/day so underweight beginners still hit full MPS stimulus)
  const proteinTargetG = Math.max(96, Math.round(weight * 2.0));

  const span = target - start;
  const m1 = Math.round(start + span * 0.35);
  const m2 = Math.round(start + span * 0.72);
  const milestones: WeightMilestone[] = [
    { label: "Foundation", weightKg: m1, reached: weight >= m1 },
    { label: "Athletic Base", weightKg: m2, reached: weight >= m2 },
    { label: "Clean Target", weightKg: target, reached: weight >= target },
  ];

  return {
    bmi,
    bmiStatus,
    kgRemaining,
    kgGained,
    progressPct,
    maintenanceKcal,
    cleanSurplusKcal,
    proteinTargetG,
    weeklyGainRangeKg: "+0.25 to +0.35 kg / wk",
    milestones,
  };
}
