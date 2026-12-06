import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  KeyRound,
  Laptop,
  Lock,
  ShieldCheck,
  Smartphone,
  Trash2,
  Unlock,
} from "lucide-react";
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { getFirebaseClient } from "@/lib/firebase/client";
import { getSavedGeminiApiKey, saveGeminiApiKey } from "@/lib/ai/gemini-client";
import type { OwnerProfile, TrustedDevice } from "@/types/domain";

interface SecurityDevicesPanelProps {
  uid: string;
  ownerEmail: string;
  currentDeviceId: string;
  uidLockConfigured: boolean;
}

export function SecurityDevicesPanel({
  uid,
  ownerEmail,
  currentDeviceId,
  uidLockConfigured,
}: SecurityDevicesPanelProps) {
  const [devices, setDevices] = useState<TrustedDevice[]>([]);
  const [registryLocked, setRegistryLocked] = useState(false);
  const [maxDevices, setMaxDevices] = useState(2);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  const [geminiKey, setGeminiKey] = useState(() => getSavedGeminiApiKey());
  const [keySavedMsg, setKeySavedMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const client = getFirebaseClient();
    if (!client || !uid) return;
    setLoading(true);
    try {
      const [profileSnap, devicesSnap] = await Promise.all([
        getDoc(doc(client.db, `users/${uid}/config/profile`)),
        getDocs(collection(client.db, `users/${uid}/trustedDevices`)),
      ]);
      const prof = profileSnap.data() as OwnerProfile | undefined;
      setRegistryLocked(Boolean(prof?.deviceRegistryLocked));
      setMaxDevices(prof?.maxTrustedDevices ?? 2);
      setDevices(devicesSnap.docs.map((d) => d.data() as TrustedDevice));
    } finally {
      setLoading(false);
    }
  }, [uid]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleLock = async () => {
    const client = getFirebaseClient();
    if (!client || !uid) return;
    setBusy(true);
    setMessage(null);
    try {
      const next = !registryLocked;
      await setDoc(
        doc(client.db, `users/${uid}/config/profile`),
        { deviceRegistryLocked: next, updatedAt: new Date().toISOString() },
        { merge: true }
      );
      setRegistryLocked(next);
      setMessage(
        next
          ? "Device Registry LOCKED. No new devices can sign in."
          : "Device Registry UNLOCKED. You may now enroll your second personal device."
      );
    } finally {
      setBusy(false);
    }
  };

  const revokeDevice = async (deviceId: string) => {
    const client = getFirebaseClient();
    if (!client || !uid || deviceId === currentDeviceId) return;
    setBusy(true);
    try {
      await deleteDoc(doc(client.db, `users/${uid}/trustedDevices/${deviceId}`));
      await load();
    } finally {
      setBusy(false);
    }
  };

  const handleSaveGeminiKey = (e: React.FormEvent) => {
    e.preventDefault();
    saveGeminiApiKey(geminiKey);
    setKeySavedMsg(
      geminiKey.trim()
        ? "Gemini API key saved locally on this device only (never uploaded or committed)."
        : "Gemini API key cleared (heuristic fallback active)."
    );
  };

  const handleCopyUid = async () => {
    await navigator.clipboard.writeText(uid);
    setCopiedUid(true);
    window.setTimeout(() => setCopiedUid(false), 2000);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-ink-primary">
          Security, Trusted Devices &amp; Local AI Vault
        </h1>
        <p className="text-sm text-ink-secondary">
          Locked exclusively to your single Google account ({ownerEmail}) with zero API keys in
          GitHub.
        </p>
      </div>

      {/* Owner UID Card */}
      <div className="rounded-card border border-border bg-surface p-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-ink-primary">
              Your Single-Owner Google UID
              {uidLockConfigured ? (
                <span className="ml-2 rounded-control bg-accent-money-soft px-2 py-0.5 text-[11px] font-semibold text-accent-money">
                  Hard-Locked in .env.local
                </span>
              ) : (
                <span className="ml-2 rounded-control bg-accent-alert-soft px-2 py-0.5 text-[11px] font-semibold text-accent-alert">
                  Paste into VITE_OWNER_UID &amp; run npm run rules:deploy
                </span>
              )}
            </div>
            <div className="mt-1 font-mono text-xs text-ink-secondary">{uid}</div>
          </div>
          <button
            type="button"
            onClick={handleCopyUid}
            className="inline-flex items-center gap-1.5 rounded-control border border-border-strong bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-primary hover:bg-surface-subtle"
          >
            {copiedUid ? <Check className="h-3.5 w-3.5 text-accent-money" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedUid ? "Copied UID" : "Copy UID"}
          </button>
        </div>
      </div>

      {/* Trusted Device Lock */}
      <div className="rounded-card border border-border bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-control ${
                registryLocked
                  ? "bg-accent-money-soft text-accent-money"
                  : "bg-accent-alert-soft text-accent-alert"
              }`}
            >
              {registryLocked ? <Lock className="h-5 w-5" /> : <Unlock className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">
                Trusted Device Registry:{" "}
                {registryLocked ? "LOCKED" : "OPEN FOR ENROLLMENT"}
              </h2>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Sign in on your Windows PC and Mobile Phone (max {maxDevices} devices), then lock
                this registry so no third device can ever access AxisOS.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={busy || loading}
            onClick={toggleLock}
            className={`rounded-control px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-60 ${
              registryLocked
                ? "bg-ink-primary hover:bg-gray-800"
                : "bg-accent-money hover:bg-emerald-700"
            }`}
          >
            {registryLocked ? "Unlock to Add Device" : "Lock Device Registry"}
          </button>
        </div>
        {message ? (
          <p className="mt-3 rounded-control bg-canvas px-3 py-2 text-xs font-medium text-ink-primary">
            {message}
          </p>
        ) : null}

        <div className="mt-4 space-y-2">
          <div className="text-xs font-semibold text-ink-secondary">
            Authorized Devices ({devices.length} / {maxDevices})
          </div>
          {loading ? (
            <p className="text-xs text-ink-muted">Loading trusted devices...</p>
          ) : (
            devices.map((dev) => {
              const isCurrent = dev.deviceId === currentDeviceId;
              return (
                <div
                  key={dev.deviceId}
                  className="flex items-center justify-between gap-3 rounded-control border border-border bg-canvas p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-control border border-border bg-surface text-ink-secondary">
                      {dev.platform === "mobile" ? (
                        <Smartphone className="h-4 w-4" />
                      ) : (
                        <Laptop className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-sm font-medium text-ink-primary">
                        {dev.label}
                        {isCurrent && (
                          <span className="rounded-control bg-accent-money-soft px-2 py-0.5 text-[11px] font-semibold text-accent-money">
                            This Device
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[11px] text-ink-muted">
                        ID: {dev.deviceId.slice(0, 12)}... • Last seen:{" "}
                        {new Date(dev.lastSeenAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  {!isCurrent && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => revokeDevice(dev.deviceId)}
                      className="inline-flex items-center gap-1 rounded-control border border-red-200 bg-accent-danger-soft px-2.5 py-1.5 text-xs font-semibold text-accent-danger hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Revoke
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* BYOK Local Gemini API Key Vault */}
      <form
        onSubmit={handleSaveGeminiKey}
        className="rounded-card border border-border bg-surface p-5 shadow-card"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
          <KeyRound className="h-4 w-4 text-accent-learn" />
          Personal Gemini API Key (Device-Local Vault)
        </div>
        <p className="mt-1 text-xs text-ink-secondary">
          Powers multimodal UE 5.8 screenshot grading and the AI Money Friction-Breaker directly
          from your Windows &amp; Android apps. Stored only in this device&apos;s local storage —
          never synced to GitHub.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            type="password"
            value={geminiKey}
            onChange={(e) => setGeminiKey(e.target.value)}
            placeholder="AIzaSy... (Get free key at aistudio.google.com/apikey)"
            className="min-w-0 flex-1 rounded-control border border-border-strong bg-canvas px-3 py-2 font-mono text-xs text-ink-primary outline-none focus:border-ink-primary focus:bg-surface"
          />
          <button
            type="submit"
            className="rounded-control bg-accent-learn px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Save Key Locally
          </button>
        </div>
        {keySavedMsg ? (
          <p className="mt-2 text-xs font-medium text-accent-money">{keySavedMsg}</p>
        ) : null}
      </form>

      <div className="rounded-card border border-border bg-surface p-4 text-xs text-ink-secondary shadow-card">
        <div className="flex items-center gap-2 font-semibold text-ink-primary">
          <ShieldCheck className="h-4 w-4 text-accent-money" />
          Offline-First Dual-Sync &amp; Zero-Secret GitHub Isolation Active
        </div>
        <p className="mt-1">
          Matches ACCI OS&apos;s standalone architecture: works offline with Firestore persistent
          local cache and keeps all Firebase/Gemini credentials strictly out of Git.
        </p>
      </div>
    </div>
  );
}
