"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Cpu,
  Laptop,
  Lock,
  ShieldCheck,
  Sparkles,
  Upload,
  XCircle,
} from "lucide-react";
import type { LearningModule, LearningModuleProgress } from "@/types/domain";
import { runInAppLearningVerification } from "@/lib/ai/gemini-client";
import { evaluateModuleReadiness } from "@/lib/logic/curriculum-engine";

interface VerificationPanelProps {
  module: LearningModule;
  progress: LearningModuleProgress | undefined;
  isMobile: boolean;
  localVerifierUrl: string;
  localVerifierOnline: boolean;
  onVerificationUpdate: (patch: Partial<LearningModuleProgress>) => Promise<void>;
}

interface LocalReportResponse {
  passed: boolean;
  projectFile?: string;
  projectEngineAssociation?: string;
  matchedAssets: string[];
  missingChecks: string[];
  receiptHash: string;
  engine?: { found: boolean; versionString?: string };
}

export function VerificationPanel({
  module,
  progress,
  isMobile,
  localVerifierUrl,
  localVerifierOnline,
  onVerificationUpdate,
}: VerificationPanelProps) {
  const readiness = evaluateModuleReadiness(module, progress);
  const watchUnlocked = readiness.readyForVerification;
  const inAppPassed = Boolean(progress?.inAppPassed);
  const needsLocal = module.localCheckSpec.requiresUe58;
  const localPassed = !needsLocal || Boolean(progress?.localCheckPassed);

  const [answers, setAnswers] = useState<string[]>(() => module.conceptQuestions.map(() => ""));
  const [reflection, setReflection] = useState("");
  const [screenshotBase64, setScreenshotBase64] = useState<string | undefined>();
  const [screenshotMimeType, setScreenshotMimeType] = useState<string | undefined>();
  const [screenshotName, setScreenshotName] = useState<string | null>(null);
  const [projectFolder, setProjectFolder] = useState("");

  const [busyInApp, setBusyInApp] = useState(false);
  const [busyLocal, setBusyLocal] = useState(false);
  const [inAppFeedback, setInAppFeedback] = useState<{
    passed: boolean;
    score: number;
    feedback: string;
    missingItems: string[];
  } | null>(null);
  const [localReport, setLocalReport] = useState<LocalReportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      const commaIdx = result.indexOf(",");
      if (commaIdx !== -1) {
        setScreenshotBase64(result.slice(commaIdx + 1));
        setScreenshotMimeType(file.type || "image/png");
      }
    };
    reader.readAsDataURL(file);
  };

  const submitInAppVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyInApp(true);
    setError(null);
    try {
      const data = await runInAppLearningVerification({
        moduleId: module.id,
        moduleTitle: module.title,
        rubric: module.verificationRubric,
        answers,
        reflectionNotes: reflection,
        screenshotBase64,
        screenshotMimeType,
      });
      setInAppFeedback(data);
      const nextInAppPassed = Boolean(data.passed);
      const fullyVerified = nextInAppPassed && localPassed;
      await onVerificationUpdate({
        inAppPassed: nextInAppPassed,
        lastAiScore: data.score,
        lastAiFeedback: data.feedback,
        status: fullyVerified ? "verified" : "verifying",
        ...(fullyVerified ? { verifiedAt: new Date().toISOString() } : {}),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "In-app verification failed.");
    } finally {
      setBusyInApp(false);
    }
  };

  const runLocalWindowsCheck = async () => {
    setBusyLocal(true);
    setError(null);
    const payload = {
      moduleId: module.id,
      projectFolderName: projectFolder.trim() || undefined,
      startedAtIso: progress?.startedAt,
      requiresUe58: module.localCheckSpec.requiresUe58,
      requiredAssetPatterns: module.localCheckSpec.requiredAssetPatterns,
      requiresPackagedExe: module.localCheckSpec.requiresPackagedExe,
    };
    try {
      let data: LocalReportResponse & { error?: string };
      if (window.axisDesktop?.verifyUeProject) {
        data = await window.axisDesktop.verifyUeProject(payload);
      } else {
        const res = await fetch(`${localVerifierUrl}/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        data = (await res.json()) as LocalReportResponse & { error?: string };
        if (!res.ok) {
          setError(data.error ?? "Local Windows Verifier returned an error.");
          return;
        }
      }
      if (data.error) {
        setError(data.error);
        return;
      }
      setLocalReport(data);
      const nextLocalPassed = Boolean(data.passed);
      const fullyVerified = inAppPassed && nextLocalPassed;
      await onVerificationUpdate({
        localCheckPassed: nextLocalPassed,
        localReceiptHash: data.receiptHash,
        status: fullyVerified ? "verified" : "verifying",
        ...(fullyVerified ? { verifiedAt: new Date().toISOString() } : {}),
      });
    } catch {
      setError(
        "Could not run Local Windows Verifier. Run inside AxisOS.exe or start local-verifier/start-verifier.ps1."
      );
    } finally {
      setBusyLocal(false);
    }
  };

  if (!watchUnlocked) {
    return (
      <div className="rounded-card border border-border bg-surface p-4 shadow-card">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
          <Lock className="h-4 w-4 text-accent-learn" />
          Verification Locked Until All Module Lessons Complete
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
          Complete every lesson in this module (no forward skipping) and study the Long-Form
          Mastery Guide to unlock hands-on verification:
        </p>
        <div className="mt-3 space-y-2 text-xs">
          <div className="flex items-center justify-between rounded-control border border-border bg-canvas px-3 py-2">
            <span className="text-ink-secondary">Video Lessons (&ge;95% each)</span>
            <span
              className={`font-mono font-semibold ${
                readiness.allVideosCompleted ? "text-accent-money" : "text-ink-primary"
              }`}
            >
              {readiness.completedVideoLessons} / {readiness.totalVideoLessons} (
              {readiness.overallWatchPct}%)
            </span>
          </div>
          <div className="flex items-center justify-between rounded-control border border-border bg-canvas px-3 py-2">
            <span className="text-ink-secondary">Long-Form Mastery Guide</span>
            <span
              className={`font-mono font-semibold ${
                readiness.guideStudied ? "text-accent-money" : "text-accent-alert"
              }`}
            >
              {readiness.guideStudied ? "STUDIED" : "PENDING"}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-card border border-border bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="rounded-control bg-accent-learn-soft px-2 py-0.5 text-[11px] font-semibold text-accent-learn">
            Hands-On Gate
          </span>
          <h3 className="mt-1.5 text-sm font-semibold text-ink-primary">
            {module.verificationTaskTitle}
          </h3>
          <p className="mt-1 text-xs text-ink-secondary">{module.verificationTaskInstructions}</p>
        </div>
        {progress?.status === "verified" && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-control bg-accent-money-soft px-2.5 py-1 text-xs font-semibold text-accent-money">
            <ShieldCheck className="h-3.5 w-3.5" />
            VERIFIED
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-control border border-red-200 bg-accent-danger-soft p-3 text-xs text-accent-danger">
          {error}
        </div>
      )}

      {/* Gate A: Outside-the-App Windows UE 5.8 Verification */}
      {needsLocal ? (
        <div className="rounded-control border border-border bg-canvas p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-primary">
              <Cpu className="h-4 w-4 text-accent-learn" />
              Outside-the-App Check (Windows UE 5.8.4)
            </span>
            {localPassed ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-money">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Passed
              </span>
            ) : (
              <span className="text-[11px] font-medium text-accent-alert">Pending</span>
            )}
          </div>
          <p className="mt-1 text-xs text-ink-secondary">{module.localCheckSpec.description}</p>

          {isMobile ? (
            <div className="mt-2.5 flex items-center gap-2 rounded-control border border-amber-200 bg-accent-alert-soft p-2.5 text-xs text-accent-alert">
              <Laptop className="h-4 w-4 shrink-0" />
              Complete &amp; verify local Unreal Engine 5.8 files on your Windows Desktop PC.
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              <input
                type="text"
                value={projectFolder}
                onChange={(e) => setProjectFolder(e.target.value)}
                placeholder="Optional subfolder inside Unreal Projects (leave blank to scan root)"
                className="w-full rounded-control border border-border-strong bg-surface px-2.5 py-1.5 font-mono text-xs text-ink-primary outline-none focus:border-ink-primary"
              />
              <button
                type="button"
                disabled={busyLocal || !localVerifierOnline}
                onClick={runLocalWindowsCheck}
                className="flex w-full items-center justify-center gap-1.5 rounded-control bg-ink-primary px-3 py-2 text-xs font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
              >
                <Cpu className="h-3.5 w-3.5" />
                {busyLocal
                  ? "Scanning UE 5.8 Project..."
                  : localVerifierOnline
                    ? "Run Local UE 5.8 File Verification"
                    : "Start local-verifier/start-verifier.ps1 First"}
              </button>
            </div>
          )}

          {localReport && (
            <div className="mt-2.5 space-y-1 rounded-control border border-border bg-surface p-2.5 text-xs">
              <div className="flex items-center gap-1.5 font-semibold">
                {localReport.passed ? (
                  <CheckCircle2 className="h-4 w-4 text-accent-money" />
                ) : (
                  <XCircle className="h-4 w-4 text-accent-danger" />
                )}
                {localReport.passed
                  ? `Verified UE ${localReport.engine?.versionString ?? "5.8"} (${localReport.projectFile ?? "project"})`
                  : "Local verification found missing items:"}
              </div>
              {localReport.matchedAssets.length > 0 && (
                <div className="font-mono text-[11px] text-accent-money">
                  Matched: {localReport.matchedAssets.join(", ")}
                </div>
              )}
              {localReport.missingChecks.map((m, i) => (
                <div key={i} className="text-accent-danger">
                  • {m}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* Gate B: Inside-the-App Verification (AI Vision + Concept Check) */}
      <form
        onSubmit={submitInAppVerification}
        className="space-y-3 rounded-control border border-border bg-canvas p-3.5"
      >
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-primary">
            <Sparkles className="h-4 w-4 text-accent-learn" />
            Inside-the-App Verification (Screenshot + Concept Check)
          </span>
          {inAppPassed ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-money">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Passed ({progress?.lastAiScore ?? 100}%)
            </span>
          ) : (
            <span className="text-[11px] font-medium text-accent-alert">Pending</span>
          )}
        </div>

        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-control border border-dashed border-border-strong bg-surface px-3 py-2.5 text-xs font-medium text-ink-secondary hover:border-ink-primary hover:text-ink-primary">
          <Upload className="h-4 w-4" />
          <span>{screenshotName ?? "Upload UE 5.8 Viewport / Blueprint Screenshot"}</span>
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>

        {module.conceptQuestions.map((q, idx) => (
          <label key={idx} className="block text-xs font-medium text-ink-secondary">
            {idx + 1}. {q}
            <input
              type="text"
              required
              value={answers[idx] ?? ""}
              onChange={(e) => {
                const next = [...answers];
                next[idx] = e.target.value;
                setAnswers(next);
              }}
              placeholder="Write your concise technical answer..."
              className="mt-1 w-full rounded-control border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-ink-primary outline-none focus:border-ink-primary"
            />
          </label>
        ))}

        <label className="block text-xs font-medium text-ink-secondary">
          Describe what you built &amp; verified in Unreal Engine 5.8:
          <textarea
            required
            rows={2}
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="Summarize your output, settings used, and any obstacle solved..."
            className="mt-1 w-full rounded-control border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-ink-primary outline-none focus:border-ink-primary"
          />
        </label>

        <button
          type="submit"
          disabled={busyInApp}
          className="flex w-full items-center justify-center gap-1.5 rounded-control bg-accent-learn px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {busyInApp ? "Evaluating with AI Mentor..." : "Submit In-App Verification"}
        </button>

        {inAppFeedback && (
          <div
            className={`rounded-control border p-2.5 text-xs ${
              inAppFeedback.passed
                ? "border-emerald-200 bg-accent-money-soft text-ink-primary"
                : "border-red-200 bg-accent-danger-soft text-ink-primary"
            }`}
          >
            <div className="font-semibold">
              {inAppFeedback.passed ? "PASS" : "NEEDS WORK"} — Score: {inAppFeedback.score}/100
            </div>
            <p className="mt-0.5 text-ink-secondary">{inAppFeedback.feedback}</p>
            {inAppFeedback.missingItems.length > 0 && (
              <ul className="mt-1 list-disc pl-4 text-accent-danger">
                {inAppFeedback.missingItems.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
