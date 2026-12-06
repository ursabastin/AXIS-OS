import { describe, expect, it } from "vitest";
import { evaluateOwnerIdentity, evaluateTrustedDevice } from "@/lib/security/owner-guard";
import type { TrustedDevice } from "@/types/domain";

const policy = {
  ownerUid: "owner-uid-1234567890",
  ownerEmail: "owner@example.com",
};

const existingPc: TrustedDevice = {
  deviceId: "pc-device-token-1234567890",
  label: "Windows Desktop PC",
  platform: "desktop",
  userAgent: "Chrome",
  approvedAt: "2026-12-06T00:00:00.000Z",
  lastSeenAt: "2026-12-06T00:00:00.000Z",
};

describe("Single-Owner Google Account Lock", () => {
  it("allows exact owner UID + verified email", () => {
    const res = evaluateOwnerIdentity(
      { uid: policy.ownerUid, email: "OWNER@example.com", email_verified: true },
      policy
    );
    expect(res.allowed).toBe(true);
  });

  it("blocks any other Google account UID", () => {
    const res = evaluateOwnerIdentity(
      { uid: "intruder-uid-999999", email: policy.ownerEmail, email_verified: true },
      policy
    );
    expect(res.allowed).toBe(false);
  });

  it("blocks unverified Google emails", () => {
    const res = evaluateOwnerIdentity(
      { uid: policy.ownerUid, email: policy.ownerEmail, email_verified: false },
      policy
    );
    expect(res.allowed).toBe(false);
  });
});

describe("Trusted Device Registry Lock", () => {
  it("allows an already-registered trusted device even when registry is locked", () => {
    const res = evaluateTrustedDevice({
      deviceId: existingPc.deviceId,
      platform: "desktop",
      existingDevices: [existingPc],
      deviceRegistryLocked: true,
      maxTrustedDevices: 2,
    });
    expect(res.allowed).toBe(true);
    expect(res.requiresRegistration).toBe(false);
  });

  it("blocks an unknown device when registry is locked", () => {
    const res = evaluateTrustedDevice({
      deviceId: "unknown-laptop-token-999999",
      platform: "desktop",
      existingDevices: [existingPc],
      deviceRegistryLocked: true,
      maxTrustedDevices: 2,
    });
    expect(res.allowed).toBe(false);
    expect(res.reason).toContain("Device Not Authorized");
  });

  it("registers a second device (Mobile) while registry is open under max cap", () => {
    const res = evaluateTrustedDevice({
      deviceId: "mobile-device-token-1234567890",
      platform: "mobile",
      existingDevices: [existingPc],
      deviceRegistryLocked: false,
      maxTrustedDevices: 2,
    });
    expect(res.allowed).toBe(true);
    expect(res.requiresRegistration).toBe(true);
  });

  it("blocks a 3rd device even when open if maxTrustedDevices (2) is reached", () => {
    const phone: TrustedDevice = {
      ...existingPc,
      deviceId: "mobile-device-token-1234567890",
      platform: "mobile",
    };
    const res = evaluateTrustedDevice({
      deviceId: "third-device-token-1234567890",
      platform: "desktop",
      existingDevices: [existingPc, phone],
      deviceRegistryLocked: false,
      maxTrustedDevices: 2,
    });
    expect(res.allowed).toBe(false);
    expect(res.reason).toContain("limit reached");
  });
});
