"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Laptop, Lock, ShieldCheck, Smartphone, Trash2, Unlock } from "lucide-react";
import type { TrustedDevice } from "@/types/domain";

interface DevicePayload {
  currentDeviceId: string;
  deviceRegistryLocked: boolean;
  maxTrustedDevices: number;
  devices: TrustedDevice[];
}

export function SecurityDevicesPanel({ ownerEmail }: { ownerEmail: string }) {
  const [data, setData] = useState<DevicePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/security/devices");
      if (res.ok) {
        setData((await res.json()) as DevicePayload);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleLock = async () => {
    if (!data) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/security/devices", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locked: !data.deviceRegistryLocked }),
      });
      if (res.ok) {
        setData({ ...data, deviceRegistryLocked: !data.deviceRegistryLocked });
        setMessage(
          !data.deviceRegistryLocked
            ? "Device Registry LOCKED. No new devices can sign in."
            : "Device Registry UNLOCKED. You may now sign in on your second device."
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const revokeDevice = async (deviceId: string) => {
    setBusy(true);
    try {
      const res = await fetch("/api/security/devices", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId }),
      });
      if (res.ok) {
        await load();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-ink-primary">
          Security &amp; Trusted Device Lock
        </h1>
        <p className="text-sm text-ink-secondary">
          AxisOS is locked exclusively to your single Google account ({ownerEmail}) and your
          trusted personal devices.
        </p>
      </div>

      <div className="rounded-card border border-border bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-control ${
                data?.deviceRegistryLocked
                  ? "bg-accent-money-soft text-accent-money"
                  : "bg-accent-alert-soft text-accent-alert"
              }`}
            >
              {data?.deviceRegistryLocked ? (
                <Lock className="h-5 w-5" />
              ) : (
                <Unlock className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">
                Trusted Device Registry:{" "}
                {data?.deviceRegistryLocked ? "LOCKED" : "OPEN FOR ENROLLMENT"}
              </h2>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Sign in on your Windows PC and Mobile Phone (max {data?.maxTrustedDevices ?? 2}{" "}
                devices), then click Lock so no third device can ever access your system.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={busy || loading}
            onClick={toggleLock}
            className={`rounded-control px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-60 ${
              data?.deviceRegistryLocked
                ? "bg-ink-primary hover:bg-gray-800"
                : "bg-accent-money hover:bg-emerald-700"
            }`}
          >
            {data?.deviceRegistryLocked ? "Unlock to Add Device" : "Lock Device Registry"}
          </button>
        </div>
        {message ? (
          <p className="mt-3 rounded-control bg-canvas px-3 py-2 text-xs font-medium text-ink-primary">
            {message}
          </p>
        ) : null}
      </div>

      <div className="rounded-card border border-border bg-surface p-5 shadow-card">
        <h2 className="text-sm font-semibold text-ink-primary">
          Authorized Devices ({data?.devices.length ?? 0} / {data?.maxTrustedDevices ?? 2})
        </h2>
        {loading ? (
          <p className="mt-3 text-xs text-ink-muted">Loading trusted devices...</p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {(data?.devices ?? []).map((dev) => {
              const isCurrent = dev.deviceId === data?.currentDeviceId;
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
            })}
          </div>
        )}
      </div>

      <div className="rounded-card border border-border bg-surface p-4 text-xs text-ink-secondary shadow-card">
        <div className="flex items-center gap-2 font-semibold text-ink-primary">
          <ShieldCheck className="h-4 w-4 text-accent-money" />
          Zero-Secret GitHub Isolation Active
        </div>
        <p className="mt-1">
          API keys, Firebase credentials, OWNER_UID, and Firestore rules are loaded strictly
          from local <code className="font-mono">.env.local</code> and never committed to GitHub.
        </p>
      </div>
    </div>
  );
}
