import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import type { DevicePlatform, TrustedDevice } from "@/types/domain";

export interface OwnerIdentityClaim {
  uid: string;
  email?: string;
  email_verified?: boolean;
}

export interface OwnerPolicyConfig {
  ownerUid: string;
  ownerEmail: string;
}

export interface OwnerCheckResult {
  allowed: boolean;
  reason?: string;
}

/**
 * Pure, testable single-owner identity enforcement.
 * Rejects any Google account that does not match BOTH configured OWNER_UID and verified OWNER_EMAIL.
 */
export function evaluateOwnerIdentity(
  claim: OwnerIdentityClaim,
  policy: OwnerPolicyConfig
): OwnerCheckResult {
  if (!policy.ownerUid || !policy.ownerEmail) {
    return {
      allowed: false,
      reason: "Server OWNER_UID or OWNER_EMAIL is not configured in .env.local.",
    };
  }

  if (!claim.email_verified) {
    return {
      allowed: false,
      reason: "Google account email must be verified.",
    };
  }

  if (claim.uid !== policy.ownerUid) {
    return {
      allowed: false,
      reason: "Access denied: this AxisOS instance is locked to a single personal Google UID.",
    };
  }

  if ((claim.email ?? "").toLowerCase() !== policy.ownerEmail.toLowerCase()) {
    return {
      allowed: false,
      reason: "Access denied: Google email does not match the configured owner.",
    };
  }

  return { allowed: true };
}

export interface DeviceEvaluationInput {
  deviceId: string;
  platform: DevicePlatform;
  existingDevices: TrustedDevice[];
  deviceRegistryLocked: boolean;
  maxTrustedDevices: number;
}

export interface DeviceEvaluationResult {
  allowed: boolean;
  requiresRegistration: boolean;
  reason?: string;
}

/**
 * Pure, testable Trusted Device Registry policy:
 * - Already-registered device -> always allowed.
 * - Unknown device while registry is LOCKED -> 403 blocked.
 * - Unknown device while registry is OPEN -> allowed only if below maxTrustedDevices (default 2: PC + Phone).
 */
export function evaluateTrustedDevice(input: DeviceEvaluationInput): DeviceEvaluationResult {
  if (!input.deviceId || input.deviceId.trim().length < 16) {
    return {
      allowed: false,
      requiresRegistration: false,
      reason: "Invalid device identifier.",
    };
  }

  const known = input.existingDevices.some((d) => d.deviceId === input.deviceId);
  if (known) {
    return { allowed: true, requiresRegistration: false };
  }

  if (input.deviceRegistryLocked) {
    return {
      allowed: false,
      requiresRegistration: false,
      reason:
        "Device Not Authorized: Trusted Device Registry is locked. Unlock it from an already-trusted device to add a new device.",
    };
  }

  if (input.existingDevices.length >= input.maxTrustedDevices) {
    return {
      allowed: false,
      requiresRegistration: false,
      reason: `Device limit reached (${input.maxTrustedDevices} devices max). Revoke an existing device first.`,
    };
  }

  return { allowed: true, requiresRegistration: true };
}

const SESSION_COOKIE_NAME = "axis_os_session";

export function signSessionToken(payload: { uid: string; deviceId: string; exp: number }): string {
  const secret = process.env.SESSION_COOKIE_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("SESSION_COOKIE_SECRET must be at least 16 characters in .env.local.");
  }
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined
): { uid: string; deviceId: string; exp: number } | null {
  if (!token) return null;
  const secret = process.env.SESSION_COOKIE_SECRET;
  if (!secret || secret.length < 16) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as {
      uid: string;
      deviceId: string;
      exp: number;
    };
    if (Date.now() > parsed.exp) return null;
    if (parsed.uid !== process.env.OWNER_UID) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getAuthenticatedSessionFromRequest(req: NextRequest) {
  const cookie = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(cookie);
}

export { SESSION_COOKIE_NAME };
