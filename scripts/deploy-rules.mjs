#!/usr/bin/env node
/**
 * Renders owner-locked `firestore.rules` from `firestore.rules.template`
 * using VITE_OWNER_UID (or OWNER_UID) in `.env.local`, keeping personal IDs out of Git.
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const envPath = path.join(root, ".env.local");

function loadEnvLocal() {
  if (!fs.existsSync(envPath)) {
    throw new Error(".env.local not found. Copy .env.example to .env.local and set VITE_OWNER_UID.");
  }
  const raw = fs.readFileSync(envPath, "utf8");
  const env = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    env[key] = val;
  }
  return env;
}

const env = loadEnvLocal();
const ownerUid = env.VITE_OWNER_UID || env.OWNER_UID || process.env.VITE_OWNER_UID || process.env.OWNER_UID;
if (!ownerUid || ownerUid.length < 10) {
  throw new Error(
    "VITE_OWNER_UID is missing in .env.local. Sign in once in AxisOS, copy your UID from Security & Devices, paste it into VITE_OWNER_UID, then run `npm run rules:deploy`."
  );
}

const tpl = fs.readFileSync(path.join(root, "firestore.rules.template"), "utf8");
const rendered = tpl.replaceAll("__OWNER_UID__", ownerUid);
fs.writeFileSync(path.join(root, "firestore.rules"), rendered, "utf8");
console.log(`Rendered firestore.rules locked strictly to OWNER_UID (${ownerUid.slice(0, 6)}...)`);

if (!process.argv.includes("--render-only")) {
  console.log("Deploying firestore.rules via npx firebase-tools@latest...");
  execSync("npx -y firebase-tools@latest deploy --only firestore:rules", {
    stdio: "inherit",
  });
}
