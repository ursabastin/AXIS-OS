#!/usr/bin/env node
/**
 * Renders owner-locked `firestore.rules` and `storage.rules` from templates
 * using OWNER_UID in `.env.local`, keeping personal IDs out of Git.
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const envPath = path.join(root, ".env.local");

function loadEnvLocal() {
  if (!fs.existsSync(envPath)) {
    throw new Error(".env.local not found. Copy .env.example to .env.local and set OWNER_UID.");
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
const ownerUid = env.OWNER_UID || process.env.OWNER_UID;
if (!ownerUid || ownerUid.length < 10) {
  throw new Error("OWNER_UID is missing or invalid in .env.local.");
}

for (const base of ["firestore.rules", "storage.rules"]) {
  const tpl = fs.readFileSync(path.join(root, `${base}.template`), "utf8");
  const rendered = tpl.replaceAll("__OWNER_UID__", ownerUid);
  fs.writeFileSync(path.join(root, base), rendered, "utf8");
  console.log(`Rendered ${base} for OWNER_UID (${ownerUid.slice(0, 6)}...)`);
}

if (!process.argv.includes("--render-only")) {
  const onlyTarget = process.argv.includes("--with-storage")
    ? "firestore:rules,storage"
    : "firestore:rules";
  console.log(`Deploying ${onlyTarget} via npx firebase-tools@latest...`);
  execSync(`npx -y firebase-tools@latest deploy --only ${onlyTarget}`, {
    stdio: "inherit",
  });
}
