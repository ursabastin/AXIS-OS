import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { getAuthenticatedSessionFromRequest } from "@/lib/security/owner-guard";

const requestSchema = z.object({
  title: z.string().min(2).max(200),
  streamId: z.enum(["brain-os-social", "nestofpicks"]),
  microFirstStep: z.string().optional(),
});

function buildDeterministicFallback(title: string, streamId: "brain-os-social" | "nestofpicks") {
  if (streamId === "brain-os-social") {
    return {
      microFirstStep: `Open Brain OS notes and write ONE messy 1-sentence hook for "${title}".`,
      steps: [
        `Minute 1-5: Draft 3 raw bullet points explaining the concrete problem Brain OS solves for "${title}".`,
        "Minute 6-10: Record a 30-second rough screen capture or assemble 1 simple visual slide (no perfectionism).",
        "Minute 11-15: Write a 2-line caption with 1 call-to-action and hit Publish or Schedule immediately.",
      ],
      source: "fallback" as const,
    };
  }
  return {
    microFirstStep: `Open your workspace for "${title}" and complete the smallest single 2-minute sub-action.`,
    steps: [
      `Minute 1-5: Define the single concrete output needed to call "${title}" done today.`,
      "Minute 6-10: Produce the ugly first version without optimizing or refactoring.",
      "Minute 11-15: Ship or publish the deliverable and log it as completed.",
    ],
    source: "fallback" as const,
  };
}

export async function POST(req: NextRequest) {
  const session = getAuthenticatedSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: z.infer<typeof requestSchema>;
  try {
    body = requestSchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(buildDeterministicFallback(body.title, body.streamId));
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const prompt = `You are a behavioral psychology & execution coach helping a solo builder overcome "Builder's Procrastination" (they build systems easily but stall at publishing/earning).
Stream: ${body.streamId === "brain-os-social" ? "Brain OS Social Media Content" : "NestOfPicks standalone execution task"}
Stalled Task: "${body.title}"
Current first step: "${body.microFirstStep ?? "none"}"

Return ONLY valid JSON matching:
{
  "microFirstStep": "One laughably tiny physical action taking <= 90 seconds to break inertia",
  "steps": ["5-minute step 1", "5-minute step 2", "5-minute step 3 (shipping/publishing)"]
}`;

    const result = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { responseMimeType: "application/json" },
    });

    const parsed = JSON.parse(result.text ?? "{}") as {
      microFirstStep?: string;
      steps?: string[];
    };

    if (!parsed.microFirstStep || !Array.isArray(parsed.steps) || parsed.steps.length < 3) {
      return NextResponse.json(buildDeterministicFallback(body.title, body.streamId));
    }

    return NextResponse.json({
      microFirstStep: parsed.microFirstStep,
      steps: parsed.steps.slice(0, 3),
      source: "gemini",
    });
  } catch (err) {
    console.error("Friction-breaker AI fallback:", err);
    return NextResponse.json(buildDeterministicFallback(body.title, body.streamId));
  }
}
