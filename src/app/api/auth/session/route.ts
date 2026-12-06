import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFirebaseAdmin, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import {
  evaluateOwnerIdentity,
  evaluateTrustedDevice,
  getAuthenticatedSessionFromRequest,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/security/owner-guard";
import type { OwnerProfile, TrustedDevice } from "@/types/domain";

const sessionRequestSchema = z.object({
  idToken: z.string().min(20),
  deviceId: z.string().min(16).max(128),
  platform: z.enum(["desktop", "mobile"]),
  label: z.string().min(1).max(80),
});

export async function POST(req: NextRequest) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Firebase Admin SDK is not configured on the server." },
      { status: 503 }
    );
  }

  let body: z.infer<typeof sessionRequestSchema>;
  try {
    body = sessionRequestSchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid session payload." }, { status: 400 });
  }

  try {
    const { auth, db } = getFirebaseAdmin();
    const decoded = await auth.verifyIdToken(body.idToken, true);

    const ownerCheck = evaluateOwnerIdentity(
      {
        uid: decoded.uid,
        email: decoded.email,
        email_verified: decoded.email_verified,
      },
      {
        ownerUid: process.env.OWNER_UID ?? "",
        ownerEmail: process.env.OWNER_EMAIL ?? "",
      }
    );

    if (!ownerCheck.allowed) {
      return NextResponse.json(
        { error: ownerCheck.reason ?? "Unauthorized account.", code: "OWNER_MISMATCH" },
        { status: 403 }
      );
    }

    const nowIso = new Date().toISOString();
    const maxTrustedDevices = Number(process.env.MAX_TRUSTED_DEVICES || "2");
    const profileRef = db.doc(`users/${decoded.uid}/config/profile`);
    const devicesCol = db.collection(`users/${decoded.uid}/trustedDevices`);

    const [profileSnap, devicesSnap] = await Promise.all([profileRef.get(), devicesCol.get()]);

    let profile: OwnerProfile;
    if (!profileSnap.exists) {
      profile = {
        uid: decoded.uid,
        email: decoded.email ?? process.env.OWNER_EMAIL ?? "",
        deviceRegistryLocked: false,
        maxTrustedDevices,
        ueProjectRootPath: process.env.UE_PROJECTS_ROOT ?? "",
        ueDetectedVersion: "5.8.4",
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      await profileRef.set(profile);
    } else {
      profile = profileSnap.data() as OwnerProfile;
    }

    const existingDevices = devicesSnap.docs.map((d) => d.data() as TrustedDevice);
    const deviceEval = evaluateTrustedDevice({
      deviceId: body.deviceId,
      platform: body.platform,
      existingDevices,
      deviceRegistryLocked: Boolean(profile.deviceRegistryLocked),
      maxTrustedDevices: profile.maxTrustedDevices || maxTrustedDevices,
    });

    if (!deviceEval.allowed) {
      return NextResponse.json(
        { error: deviceEval.reason ?? "Device not authorized.", code: "DEVICE_BLOCKED" },
        { status: 403 }
      );
    }

    const deviceRef = devicesCol.doc(body.deviceId);
    const ua = req.headers.get("user-agent") ?? "unknown";
    if (deviceEval.requiresRegistration) {
      const newDevice: TrustedDevice = {
        deviceId: body.deviceId,
        label: body.label,
        platform: body.platform,
        userAgent: ua.slice(0, 180),
        approvedAt: nowIso,
        lastSeenAt: nowIso,
      };
      await deviceRef.set(newDevice);
    } else {
      await deviceRef.set({ lastSeenAt: nowIso }, { merge: true });
    }

    const sessionToken = signSessionToken({
      uid: decoded.uid,
      deviceId: body.deviceId,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    const response = NextResponse.json({
      ok: true,
      profile,
      deviceRegistered: deviceEval.requiresRegistration,
    });

    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (err) {
    console.error("Session auth error:", err);
    return NextResponse.json({ error: "Failed to verify Google session." }, { status: 401 });
  }
}

export async function GET(req: NextRequest) {
  const session = getAuthenticatedSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    uid: session.uid,
    deviceId: session.deviceId,
  });
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
