import type { DevicePlatform, TrustedDevice } from "@/types/domain";

export interface OwnerIdentityClaim {
  uid: string;
  email?: string;
  email_verified?: boolean;
}

export interface OwnerPolicyConfig {
  ownerUid?: string;
  ownerEmail: string;
}

export interface OwnerCheckResult {
  allowed: boolean;
  reason?: string;
}

/**
 * Pure, testable single-owner identity enforcement.
 * - Always requires verified Google email matching configured ownerEmail.
 * - When ownerUid is set, strictly enforces exact UID match too.
 */
export function evaluateOwnerIdentity(
  claim: OwnerIdentityClaim,
  policy: OwnerPolicyConfig
): OwnerCheckResult {
  if (!policy.ownerEmail) {
    return {
      allowed: false,
      reason: "VITE_OWNER_EMAIL is not configured in .env.local.",
    };
  }

  if (!claim.email_verified) {
    return {
      allowed: false,
      reason: "Google account email must be verified.",
    };
  }

  if ((claim.email ?? "").toLowerCase() !== policy.ownerEmail.toLowerCase()) {
    return {
      allowed: false,
      reason: "Access denied: this AxisOS instance is locked to a single personal Google email.",
    };
  }

  if (policy.ownerUid && policy.ownerUid.trim().length > 0 && claim.uid !== policy.ownerUid.trim()) {
    return {
      allowed: false,
      reason: "Access denied: this AxisOS instance is locked to a single personal Google UID.",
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
 * - Unknown device while registry is LOCKED -> blocked.
 * - Unknown device while registry is OPEN -> allowed only under maxTrustedDevices (default 2: PC + Phone).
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
