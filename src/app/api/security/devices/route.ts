import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFirebaseAdmin } from "@/lib/firebase/admin";
import { getAuthenticatedSessionFromRequest } from "@/lib/security/owner-guard";
import type { OwnerProfile, TrustedDevice } from "@/types/domain";

const toggleLockSchema = z.object({
  locked: z.boolean(),
});

const revokeDeviceSchema = z.object({
  deviceId: z.string().min(16),
});

export async function GET(req: NextRequest) {
  const session = getAuthenticatedSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = getFirebaseAdmin();
  const [profileSnap, devicesSnap] = await Promise.all([
    db.doc(`users/${session.uid}/config/profile`).get(),
    db.collection(`users/${session.uid}/trustedDevices`).get(),
  ]);

  const profile = profileSnap.data() as OwnerProfile | undefined;
  const devices = devicesSnap.docs.map((d) => d.data() as TrustedDevice);

  return NextResponse.json({
    currentDeviceId: session.deviceId,
    deviceRegistryLocked: Boolean(profile?.deviceRegistryLocked),
    maxTrustedDevices: profile?.maxTrustedDevices ?? 2,
    devices,
  });
}

export async function PATCH(req: NextRequest) {
  const session = getAuthenticatedSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: z.infer<typeof toggleLockSchema>;
  try {
    body = toggleLockSchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { db } = getFirebaseAdmin();
  await db.doc(`users/${session.uid}/config/profile`).set(
    {
      deviceRegistryLocked: body.locked,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );

  return NextResponse.json({ ok: true, deviceRegistryLocked: body.locked });
}

export async function DELETE(req: NextRequest) {
  const session = getAuthenticatedSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: z.infer<typeof revokeDeviceSchema>;
  try {
    body = revokeDeviceSchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid deviceId" }, { status: 400 });
  }

  if (body.deviceId === session.deviceId) {
    return NextResponse.json(
      { error: "Cannot revoke the currently active device." },
      { status: 400 }
    );
  }

  const { db } = getFirebaseAdmin();
  await db.doc(`users/${session.uid}/trustedDevices/${body.deviceId}`).delete();
  return NextResponse.json({ ok: true });
}
