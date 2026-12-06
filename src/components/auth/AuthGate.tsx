"use client";

import React from "react";
import { Lock, LogIn, ShieldAlert, Wrench } from "lucide-react";
import { useAxisAuth } from "@/context/AxisAuthContext";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { status, errorMessage, missingEnvKeys, signInWithGoogle } = useAxisAuth();

  if (status === "authorized") {
    return <>{children}</>;
  }

  if (status === "checking" || status === "verifying_owner") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
        <div className="w-full max-w-sm rounded-card border border-border bg-surface p-6 text-center shadow-card">
          <div className="mx-auto h-8 w-8 animate-spin rounded-control border-2 border-border-strong border-t-ink-primary" />
          <p className="mt-3 text-sm font-medium text-ink-primary">
            {status === "verifying_owner"
              ? "Verifying single-owner Google identity & trusted device..."
              : "Initializing AxisOS..."}
          </p>
        </div>
      </div>
    );
  }

  if (status === "needs_setup") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
        <div className="w-full max-w-xl rounded-card border border-border bg-surface p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-control bg-accent-learn-soft text-accent-learn">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-ink-primary">
                AxisOS Zero-Secret Setup Required
              </h1>
              <p className="text-xs text-ink-secondary">
                No personal API keys are stored in source control. Connect your own Firebase
                project to launch.
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-control border border-border bg-canvas p-4">
            <p className="text-xs font-semibold text-ink-primary">
              Missing Environment Variables in <code className="font-mono">.env.local</code>:
            </p>
            <ul className="mt-2 space-y-1 font-mono text-xs text-accent-danger">
              {missingEnvKeys.map((k) => (
                <li key={k}>• {k}</li>
              ))}
            </ul>
          </div>

          <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-xs text-ink-secondary">
            <li>
              Copy <code className="font-mono text-ink-primary">.env.example</code> to{" "}
              <code className="font-mono text-ink-primary">.env.local</code>.
            </li>
            <li>
              Add your Firebase Client + Admin keys, your single Google{" "}
              <code className="font-mono text-ink-primary">OWNER_UID</code> /{" "}
              <code className="font-mono text-ink-primary">OWNER_EMAIL</code>, and{" "}
              <code className="font-mono text-ink-primary">GEMINI_API_KEY</code>.
            </li>
            <li>
              Run <code className="font-mono text-ink-primary">npm run rules:deploy</code> and
              restart <code className="font-mono text-ink-primary">npm run dev</code>.
            </li>
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
      <div className="w-full max-w-md rounded-card border border-border bg-surface p-7 shadow-card">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-control bg-ink-primary text-white">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-ink-primary">AxisOS v1.0</h1>
            <p className="text-xs text-ink-secondary">
              Private Single-Owner Execution &amp; UE 5.8 Learning OS
            </p>
          </div>
        </div>

        {errorMessage ? (
          <div className="mt-5 flex items-start gap-2.5 rounded-control border border-red-200 bg-accent-danger-soft p-3.5 text-xs text-accent-danger">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <div className="font-semibold">
                {status === "blocked" ? "Access Blocked" : "Sign-In Notice"}
              </div>
              <p className="mt-0.5 text-red-700">{errorMessage}</p>
            </div>
          </div>
        ) : null}

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={signInWithGoogle}
            className="flex w-full items-center justify-center gap-2 rounded-control bg-ink-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800"
          >
            <LogIn className="h-4 w-4" />
            Continue with Owner Google Account
          </button>
          <p className="text-center text-[11px] text-ink-muted">
            Enforces verified single-account UID lock and trusted-device binding.
          </p>
        </div>
      </div>
    </div>
  );
}
