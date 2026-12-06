import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { getAuthenticatedSessionFromRequest } from "@/lib/security/owner-guard";

const verifySchema = z.object({
  moduleId: z.string().min(1),
  moduleTitle: z.string().min(1),
  rubric: z.string().min(1),
  answers: z.array(z.string().min(3)).min(1).max(5),
  reflectionNotes: z.string().min(10).max(2000),
  screenshotBase64: z.string().optional(),
  screenshotMimeType: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const session = getAuthenticatedSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: z.infer<typeof verifySchema>;
  try {
    body = verifySchema.parse(await req.json());
  } catch {
    return NextResponse.json(
      { error: "Please answer all concept questions and describe your UE 5.8 output (min 10 chars)." },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // Clean deterministic rubric fallback when user has not yet added GEMINI_API_KEY
    const substantive =
      body.answers.every((a) => a.trim().length >= 12) &&
      body.reflectionNotes.trim().length >= 25;
    return NextResponse.json({
      passed: substantive,
      score: substantive ? 85 : 45,
      feedback: substantive
        ? "Heuristic check passed (GEMINI_API_KEY not configured yet — add it in .env.local for full multimodal UE 5.8 screenshot vision grading)."
        : "Provide more specific technical detail in your answers and reflection (at least 12 characters per answer and 25 characters in reflection).",
      missingItems: substantive ? [] : ["More detailed technical explanation of your UE 5.8 result"],
      mode: "heuristic",
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
      {
        text: `You are a strict, encouraging Senior Unreal Engine 5.8 Solo Game-Dev Mentor verifying whether the student truly completed a hands-on module before unlocking the next lesson.

Module: ${body.moduleTitle} (${body.moduleId})
Expected Output Rubric: ${body.rubric}
Student Concept Answers:
${body.answers.map((a, i) => `Q${i + 1}: ${a}`).join("\n")}

Student Output Description:
${body.reflectionNotes}

${body.screenshotBase64 ? "A screenshot of their Unreal Engine 5.8 / work artifact is attached. Inspect it carefully against the rubric." : "No screenshot attached — evaluate strictly on technical accuracy and flag if a screenshot is strongly recommended."}

Return ONLY valid JSON:
{
  "passed": boolean,
  "score": number (0-100, pass threshold is >= 70),
  "feedback": "Concise 2-3 sentence mentor critique",
  "missingItems": ["specific item if failed, or empty array if passed"]
}`,
      },
    ];

    if (body.screenshotBase64 && body.screenshotMimeType) {
      parts.push({
        inlineData: {
          mimeType: body.screenshotMimeType,
          data: body.screenshotBase64,
        },
      });
    }

    const result = await ai.models.generateContent({
      model,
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

    return NextResponse.json({
      passed,
      score,
      feedback: parsed.feedback ?? "Evaluation completed.",
      missingItems: Array.isArray(parsed.missingItems) ? parsed.missingItems : [],
      mode: "gemini-vision",
    });
  } catch (err) {
    console.error("In-App Verification error:", err);
    return NextResponse.json(
      { error: "AI verification service failed. Check GEMINI_API_KEY in .env.local." },
      { status: 502 }
    );
  }
}
