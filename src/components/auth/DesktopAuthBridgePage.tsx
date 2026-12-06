import React, { useState } from "react";
import { CheckCircle2, LogIn, ShieldAlert } from "lucide-react";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getFirebaseClient } from "@/lib/firebase/client";

/**
 * Opened inside the user's real Chrome/Edge browser by Electron (`desktop/main.cjs`)
 * on `http://localhost:47890/?desktop_auth=1&nonce=...`.
 * Runs Google Sign-In in real Chrome (zero Electron popup issues!) and hands the
 * Google ID token back to AxisOS Desktop via one-time nonce callback.
 */
export function DesktopAuthBridgePage({ nonce }: { nonce: string }) {
  const [state, setState] = useState<"ready" | "signing" | "done" | "error">("ready");
  const [message, setMessage] = useState<string>("");

  const handleGoogleSignIn = async () => {
    const client = getFirebaseClient();
    if (!client) {
      setState("error");
      setMessage("Firebase is not configured.");
      return;
    }

    setState("signing");
    setMessage("");
    try {
      const result = await signInWithPopup(client.auth, client.googleProvider);
      const cred = GoogleAuthProvider.credentialFromResult(result);
      const idToken = cred?.idToken;
      if (!idToken) {
        throw new Error("Google did not return an OAuth ID token.");
      }

      const res = await fetch("/__desktop_auth_callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nonce,
          idToken,
          email: result.user.email ?? "",
        }),
      });

      if (!res.ok) {
        throw new Error("Could not deliver sign-in token back to AxisOS Desktop.");
      }

      setState("done");
      setMessage(`Signed in as ${result.user.email}. You can close this browser tab and return to AxisOS.`);
    } catch (err) {
      setState("error");
      setMessage(err instanceof Error ? err.message : "Google Sign-In failed.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
      <div className="w-full max-w-md rounded-card border border-border bg-surface p-7 shadow-card">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-control bg-ink-primary font-mono text-xs font-bold text-white">
            AX
          </div>
          <div>
            <h1 className="text-lg font-semibold text-ink-primary">AxisOS Desktop Sign-In</h1>
            <p className="text-xs text-ink-secondary">
              Secure system-browser Google authentication
            </p>
          </div>
        </div>

        {state === "done" ? (
          <div className="mt-5 flex items-start gap-2.5 rounded-control border border-emerald-200 bg-accent-money-soft p-4 text-xs text-accent-money">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <div className="font-semibold">Authentication Complete</div>
              <p className="mt-0.5 text-ink-primary">{message}</p>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {state === "error" && message ? (
              <div className="flex items-start gap-2 rounded-control border border-red-200 bg-accent-danger-soft p-3 text-xs text-accent-danger">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{message}</span>
              </div>
            ) : null}

            <button
              type="button"
              disabled={state === "signing"}
              onClick={handleGoogleSignIn}
              className="flex w-full items-center justify-center gap-2 rounded-control bg-ink-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {state === "signing"
                ? "Completing Google Sign-In..."
                : "Sign In with Google & Return to AxisOS"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
