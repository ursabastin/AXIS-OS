import { GoogleGenAI } from "@google/genai";
import type { MoneyStreamId } from "@/types/domain";

const GEMINI_KEY_STORAGE = "axis_os_byok_gemini_key_v1";
const GEMINI_MODEL_DEFAULT = "gemini-2.5-flash";

export function getSavedGeminiApiKey(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(GEMINI_KEY_STORAGE) ?? "";
}

export function saveGeminiApiKey(key: string): void {
  if (typeof window === "undefined") return;
  const cleaned = key.trim();
  if (!cleaned) {
    window.localStorage.removeItem(GEMINI_KEY_STORAGE);
  } else {
    window.localStorage.setItem(GEMINI_KEY_STORAGE, cleaned);
  }
}

export interface FrictionBreakerOutput {
  microFirstStep: string;
  steps: string[];
  source: "gemini" | "fallback";
}

function buildFrictionFallback(title: string, streamId: MoneyStreamId): FrictionBreakerOutput {
  if (streamId === "brain-os-social") {
    return {
      microFirstStep: `Open Brain OS notes and write ONE messy 1-sentence hook for "${title}".`,
      steps: [
        `Minute 1-5: Draft 3 raw bullets on the exact pain point Brain OS solves for "${title}".`,
        "Minute 6-10: Capture a 30-second rough screen demo or 1 crisp slide (skip perfectionism).",
        "Minute 11-15: Write a 2-line caption with 1 clear CTA and hit Publish or Schedule.",
      ],
      source: "fallback",
    };
  }
  return {
    microFirstStep: `Open your workspace for "${title}" and finish the smallest 2-minute physical sub-action.`,
    steps: [
      `Minute 1-5: Write the exact single deliverable that makes "${title}" complete today.`,
      "Minute 6-10: Build the rough first version without refactoring or over-polishing.",
      "Minute 11-15: Ship/publish the deliverable and check it off.",
    ],
    source: "fallback",
  };
}

export async function runFrictionBreaker(input: {
  title: string;
  streamId: MoneyStreamId;
  microFirstStep?: string;
}): Promise<FrictionBreakerOutput> {
  const apiKey = getSavedGeminiApiKey();
  if (!apiKey) {
    return buildFrictionFallback(input.title, input.streamId);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are a behavioral psychology & execution coach helping a solo builder overcome "Builder's Procrastination" (they build systems easily but stall at publishing/earning).
Stream: ${input.streamId === "brain-os-social" ? "Brain OS Social Media Content" : "NestOfPicks standalone execution task"}
Stalled Task: "${input.title}"
Current first step: "${input.microFirstStep ?? "none"}"

Return ONLY valid JSON:
{
  "microFirstStep": "One laughably tiny physical action taking <= 90 seconds to break inertia",
  "steps": ["5-minute step 1", "5-minute step 2", "5-minute step 3 (shipping/publishing)"]
}`;

    const result = await ai.models.generateContent({
      model: GEMINI_MODEL_DEFAULT,
      contents: prompt,
      config: { responseMimeType: "application/json" },
    });

    const parsed = JSON.parse(result.text ?? "{}") as {
      microFirstStep?: string;
      steps?: string[];
    };

    if (!parsed.microFirstStep || !Array.isArray(parsed.steps) || parsed.steps.length < 3) {
      return buildFrictionFallback(input.title, input.streamId);
    }

    return {
      microFirstStep: parsed.microFirstStep,
      steps: parsed.steps.slice(0, 3),
      source: "gemini",
    };
  } catch {
    return buildFrictionFallback(input.title, input.streamId);
  }
}

export interface InAppVerificationOutput {
  passed: boolean;
  score: number;
  feedback: string;
  missingItems: string[];
  mode: "gemini-vision" | "heuristic";
}

export async function runInAppLearningVerification(input: {
  moduleId: string;
  moduleTitle: string;
  rubric: string;
  answers: string[];
  reflectionNotes: string;
  screenshotBase64?: string;
  screenshotMimeType?: string;
}): Promise<InAppVerificationOutput> {
  const apiKey = getSavedGeminiApiKey();

  if (!apiKey) {
    const substantive =
      input.answers.every((a) => a.trim().length >= 12) &&
      input.reflectionNotes.trim().length >= 25;
    return {
      passed: substantive,
      score: substantive ? 85 : 45,
      feedback: substantive
        ? "Heuristic verification passed (add your Gemini API key under Security & Devices to enable full multimodal UE 5.8 screenshot vision grading)."
        : "Add more concrete technical detail (at least 12 characters per answer and 25 characters in your reflection).",
      missingItems: substantive ? [] : ["More specific technical explanation of your UE 5.8 output"],
      mode: "heuristic",
    };
  }

  const ai = new GoogleGenAI({ apiKey });
  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
    {
      text: `You are a strict, encouraging Senior Unreal Engine 5.8 Solo Game-Dev Mentor verifying whether the student truly completed a hands-on module before unlocking the next lesson.

Module: ${input.moduleTitle} (${input.moduleId})
Expected Output Rubric: ${input.rubric}
Student Concept Answers:
${input.answers.map((a, i) => `Q${i + 1}: ${a}`).join("\n")}

Student Output Description:
${input.reflectionNotes}

${input.screenshotBase64 ? "A screenshot of their Unreal Engine 5.8 / work artifact is attached. Inspect it carefully against the rubric." : "No screenshot attached — evaluate strictly on technical accuracy."}

Return ONLY valid JSON:
{
  "passed": boolean,
  "score": number (0-100, pass threshold is >= 70),
  "feedback": "Concise 2-3 sentence mentor critique",
  "missingItems": ["specific item if failed, or empty array if passed"]
}`,
    },
  ];

  if (input.screenshotBase64 && input.screenshotMimeType) {
    parts.push({
      inlineData: {
        mimeType: input.screenshotMimeType,
        data: input.screenshotBase64,
      },
    });
  }

  const result = await ai.models.generateContent({
    model: GEMINI_MODEL_DEFAULT,
    contents: [{ role: "user", parts }],
    config: { responseMimeType: "application/json" },
  });

  const parsed = JSON.parse(result.text ?? "{}") as {
    passed?: boolean;
    score?: number;
    feedback?: string;
    missingItems?: string[];
  };

  const score = typeof parsed.score === "number" ? parsed.score : 0;
  const passed = Boolean(parsed.passed) && score >= 70;

  return {
    passed,
    score,
    feedback: parsed.feedback ?? "Evaluation completed.",
    missingItems: Array.isArray(parsed.missingItems) ? parsed.missingItems : [],
    mode: "gemini-vision",
  };
}
