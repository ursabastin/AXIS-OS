import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { getFirebaseClient, getFirebaseClientConfigStatus } from "@/lib/firebase/client";
import {
  buildDefaultDeviceLabel,
  detectClientPlatform,
  getOrCreateClientDeviceId,
} from "@/lib/security/device-id-client";
import { evaluateOwnerIdentity, evaluateTrustedDevice } from "@/lib/security/owner-guard";
import type { DevicePlatform, OwnerProfile, TrustedDevice } from "@/types/domain";

export type AuthGateStatus =
  | "checking"
  | "needs_setup"
  | "signed_out"
  | "verifying_owner"
  | "authorized"
  | "blocked";

interface AxisDesktopBridge {
  platform: string;
  version: string;
  signInWithGoogle?: () => Promise<{ ok: boolean; idToken?: string; error?: string }>;
  checkUeHealth?: () => Promise<{
    ok: boolean;
    engine?: { found: boolean; versionString?: string; engineDir: string };
    projectsRoot?: string;
    projectsRootExists?: boolean;
  }>;
  verifyUeProject?: (payload: {
    moduleId: string;
    projectFolderName?: string;
    startedAtIso?: string;
    requiresUe58: boolean;
    requiredAssetPatterns?: string[];
    requiresPackagedExe?: boolean;
  }) => Promise<{
    passed: boolean;
    projectFile?: string;
    projectEngineAssociation?: string;
    matchedAssets: string[];
    missingChecks: string[];
    receiptHash: string;
    engine?: { found: boolean; versionString?: string };
    error?: string;
  }>;
  minimizeWindow?: () => Promise<void>;
  toggleMaximizeWindow?: () => Promise<boolean>;
  isWindowMaximized?: () => Promise<boolean>;
  closeWindow?: () => Promise<void>;
}

declare global {
  interface Window {
    axisDesktop?: AxisDesktopBridge;
  }
}

interface AxisAuthContextValue {
  status: AuthGateStatus;
  user: User | null;
  profile: OwnerProfile | null;
  deviceId: string;
  platform: DevicePlatform;
  errorMessage: string | null;
  missingEnvKeys: string[];
  uidLockConfigured: boolean;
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

  const ownerEmail = import.meta.env.VITE_OWNER_EMAIL ?? "";
  const ownerUid = import.meta.env.VITE_OWNER_UID ?? "";
  const maxTrustedDevices = Number(import.meta.env.VITE_MAX_TRUSTED_DEVICES || "2");
  const uidLockConfigured = Boolean(ownerUid && ownerUid.trim().length >= 10);

  const verifyOwnerAndDevice = useCallback(
    async (firebaseUser: User, currentDeviceId: string, currentPlatform: DevicePlatform) => {
      const client = getFirebaseClient();
      if (!client) return;

      setStatus("verifying_owner");
      setErrorMessage(null);

      // 1. Single-owner Google account check
      const ownerCheck = evaluateOwnerIdentity(
        {
          uid: firebaseUser.uid,
          email: firebaseUser.email ?? undefined,
          email_verified: firebaseUser.emailVerified,
        },
        { ownerEmail, ownerUid }
      );

      if (!ownerCheck.allowed) {
        await signOut(client.auth);
        setUser(null);
        setProfile(null);
        setErrorMessage(ownerCheck.reason ?? "Unauthorized Google account.");
        setStatus("blocked");
        return;
      }

      // 2. Trusted Device Registry check directly in Cloud Firestore (with offline resilience)
      try {
        const nowIso = new Date().toISOString();
        const profileRef = doc(client.db, `users/${firebaseUser.uid}/config/profile`);
        const devicesCol = collection(client.db, `users/${firebaseUser.uid}/trustedDevices`);

        const [profileSnap, devicesSnap] = await Promise.all([
          getDoc(profileRef),
          getDocs(devicesCol),
        ]);

        let loadedProfile: OwnerProfile;
        if (!profileSnap.exists()) {
          loadedProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email ?? ownerEmail,
            deviceRegistryLocked: false,
            maxTrustedDevices,
            ueProjectRootPath: "",
            ueDetectedVersion: "5.8.4",
            createdAt: nowIso,
            updatedAt: nowIso,
          };
          await setDoc(profileRef, loadedProfile);
        } else {
          loadedProfile = profileSnap.data() as OwnerProfile;
        }

        const existingDevices = devicesSnap.docs.map((d) => d.data() as TrustedDevice);
        const deviceEval = evaluateTrustedDevice({
          deviceId: currentDeviceId,
          platform: currentPlatform,
          existingDevices,
          deviceRegistryLocked: Boolean(loadedProfile.deviceRegistryLocked),
          maxTrustedDevices: loadedProfile.maxTrustedDevices || maxTrustedDevices,
        });

        if (!deviceEval.allowed) {
          await signOut(client.auth);
          setUser(null);
          setProfile(null);
          setErrorMessage(deviceEval.reason ?? "Device not authorized.");
          setStatus("blocked");
          return;
        }

        const deviceRef = doc(
          client.db,
          `users/${firebaseUser.uid}/trustedDevices/${currentDeviceId}`
        );
        if (deviceEval.requiresRegistration) {
          const newDevice: TrustedDevice = {
            deviceId: currentDeviceId,
            label: buildDefaultDeviceLabel(currentPlatform),
            platform: currentPlatform,
            userAgent: navigator.userAgent.slice(0, 180),
            approvedAt: nowIso,
            lastSeenAt: nowIso,
          };
          await setDoc(deviceRef, newDevice);
        } else {
          await setDoc(deviceRef, { lastSeenAt: nowIso }, { merge: true });
        }

        setUser(firebaseUser);
        setProfile(loadedProfile);
        setStatus("authorized");
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (/permission-denied|Missing or insufficient permissions/i.test(msg)) {
          // Allow user to see their exact UID so they can paste into VITE_OWNER_UID & run `npm run rules:deploy`
          setUser(firebaseUser);
          setProfile(null);
          setErrorMessage(
            `Google sign-in succeeded (UID: ${firebaseUser.uid}), but Firestore rules blocked access. Paste this UID into VITE_OWNER_UID in .env.local and run: npm run rules:deploy`
          );
          setStatus("blocked");
          return;
        }
        // Offline-first fallback when device is offline after previous auth
        setUser(firebaseUser);
        setProfile({
          uid: firebaseUser.uid,
          email: firebaseUser.email ?? ownerEmail,
          deviceRegistryLocked: false,
          maxTrustedDevices,
          ueProjectRootPath: "",
          ueDetectedVersion: "5.8.4",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        setStatus("authorized");
      }
    },
    [ownerEmail, ownerUid, maxTrustedDevices]
  );

  useEffect(() => {
    const devId = getOrCreateClientDeviceId();
    const detected = detectClientPlatform();
    setDeviceId(devId);
    setPlatform(detected);

    const clientStatus = getFirebaseClientConfigStatus();
    if (!clientStatus.isConfigured || !ownerEmail) {
      setMissingEnvKeys([
        ...clientStatus.missingKeys,
        ...(!ownerEmail ? ["VITE_OWNER_EMAIL"] : []),
      ]);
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
      void verifyOwnerAndDevice(firebaseUser, devId, detected);
    });

    return () => unsub();
  }, [ownerEmail, verifyOwnerAndDevice]);

  const signInWithGoogle = useCallback(async () => {
    const client = getFirebaseClient();
    if (!client) {
      setStatus("needs_setup");
      return;
    }
    setErrorMessage(null);
    try {
      // On Windows Desktop (Electron), use real Chrome/Edge system-browser loopback OAuth!
      if (window.axisDesktop?.signInWithGoogle) {
        const res = await window.axisDesktop.signInWithGoogle();
        if (!res.ok || !res.idToken) {
          setErrorMessage(res.error ?? "Desktop Google Sign-In was cancelled.");
          return;
        }
        const credential = GoogleAuthProvider.credential(res.idToken);
        await signInWithCredential(client.auth, credential);
        return;
      }

      // On Web / Android WebView
      await signInWithPopup(client.auth, client.googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Google Sign-In failed.";
      setErrorMessage(msg);
    }
  }, []);

  const signOutOwner = useCallback(async () => {
    const client = getFirebaseClient();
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
        uidLockConfigured,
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
