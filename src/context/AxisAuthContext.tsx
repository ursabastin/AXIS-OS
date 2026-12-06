"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { getFirebaseClient, getFirebaseClientConfigStatus } from "@/lib/firebase/client";
import {
  buildDefaultDeviceLabel,
  detectClientPlatform,
  getOrCreateClientDeviceId,
} from "@/lib/security/device-id-client";
import type { DevicePlatform, OwnerProfile } from "@/types/domain";

export type AuthGateStatus =
  | "checking"
  | "needs_setup"
  | "signed_out"
  | "verifying_owner"
  | "authorized"
  | "blocked";

interface AxisAuthContextValue {
  status: AuthGateStatus;
  user: User | null;
  profile: OwnerProfile | null;
  deviceId: string;
  platform: DevicePlatform;
  errorMessage: string | null;
  missingEnvKeys: string[];
  signInWithGoogle: () => Promise<void>;
  signOutOwner: () => Promise<void>;
}

const AxisAuthContext = createContext<AxisAuthContextValue | null>(null);

export function AxisAuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthGateStatus>("checking");
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<OwnerProfile | null>(null);
  const [deviceId, setDeviceId] = useState<string>("");
  const [platform, setPlatform] = useState<DevicePlatform>("desktop");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [missingEnvKeys, setMissingEnvKeys] = useState<string[]>([]);

  const verifyWithServer = useCallback(
    async (firebaseUser: User, currentDeviceId: string, currentPlatform: DevicePlatform) => {
      setStatus("verifying_owner");
      setErrorMessage(null);
      try {
        const idToken = await firebaseUser.getIdToken(true);
        const res = await fetch("/api/auth/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idToken,
            deviceId: currentDeviceId,
            platform: currentPlatform,
            label: buildDefaultDeviceLabel(currentPlatform),
          }),
        });

        const data = (await res.json()) as {
          ok?: boolean;
          profile?: OwnerProfile;
          error?: string;
        };

        if (!res.ok || !data.ok) {
          const client = getFirebaseClient();
          if (client) {
            await signOut(client.auth);
          }
          setUser(null);
          setProfile(null);
          setErrorMessage(data.error ?? "Access denied.");
          setStatus("blocked");
          return;
        }

        setUser(firebaseUser);
        setProfile(data.profile ?? null);
        setStatus("authorized");
      } catch (err) {
        console.error(err);
        setErrorMessage("Could not verify owner session with server.");
        setStatus("blocked");
      }
    },
    []
  );

  useEffect(() => {
    const devId = getOrCreateClientDeviceId();
    const detected = detectClientPlatform();
    setDeviceId(devId);
    setPlatform(detected);

    const clientStatus = getFirebaseClientConfigStatus();
    if (!clientStatus.isConfigured) {
      setMissingEnvKeys(clientStatus.missingKeys);
      setStatus("needs_setup");
      return;
    }

    const client = getFirebaseClient();
    if (!client) {
      setStatus("needs_setup");
      return;
    }

    const unsub = onAuthStateChanged(client.auth, (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setStatus((prev) => (prev === "blocked" ? "blocked" : "signed_out"));
        return;
      }
      void verifyWithServer(firebaseUser, devId, detected);
    });

    return () => unsub();
  }, [verifyWithServer]);

  const signInWithGoogle = useCallback(async () => {
    const client = getFirebaseClient();
    if (!client) {
      setStatus("needs_setup");
      return;
    }
    setErrorMessage(null);
    try {
      await signInWithPopup(client.auth, client.googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Google Sign-In cancelled.";
      setErrorMessage(msg);
    }
  }, []);

  const signOutOwner = useCallback(async () => {
    const client = getFirebaseClient();
    await fetch("/api/auth/session", { method: "DELETE" });
    if (client) {
      await signOut(client.auth);
    }
    setUser(null);
    setProfile(null);
    setErrorMessage(null);
    setStatus("signed_out");
  }, []);

  return (
    <AxisAuthContext.Provider
      value={{
        status,
        user,
        profile,
        deviceId,
        platform,
        errorMessage,
        missingEnvKeys,
        signInWithGoogle,
        signOutOwner,
      }}
    >
      {children}
    </AxisAuthContext.Provider>
  );
}

export function useAxisAuth() {
  const ctx = useContext(AxisAuthContext);
  if (!ctx) {
    throw new Error("useAxisAuth must be used inside AxisAuthProvider");
  }
  return ctx;
}
