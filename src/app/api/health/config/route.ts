import { NextResponse } from "next/server";
import { isFirebaseAdminConfigured } from "@/lib/firebase/admin";

export async function GET() {
  const missingServerKeys: string[] = [];
  if (!isFirebaseAdminConfigured()) {
    missingServerKeys.push("FIREBASE_ADMIN_PROJECT_ID / CLIENT_EMAIL / PRIVATE_KEY");
  }
  if (!process.env.OWNER_UID) missingServerKeys.push("OWNER_UID");
  if (!process.env.OWNER_EMAIL) missingServerKeys.push("OWNER_EMAIL");
  if (!process.env.SESSION_COOKIE_SECRET) missingServerKeys.push("SESSION_COOKIE_SECRET");

  return NextResponse.json({
    serverReady: missingServerKeys.length === 0,
    geminiReady: Boolean(process.env.GEMINI_API_KEY),
    missingServerKeys,
  });
}
