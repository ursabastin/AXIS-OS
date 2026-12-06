#!/usr/bin/env node
/**
 * Copies built Vite `dist/` directly into `android/app/src/main/assets/public/`
 * so the Android `.apk` runs 100% standalone & offline-first (zero external server URL needed).
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const srcDist = path.join(root, "dist");
const destPublic = path.join(root, "android", "app", "src", "main", "assets", "public");

if (!fs.existsSync(srcDist)) {
  throw new Error("Vite dist/ not found. Run `npm run build` first.");
}

fs.rmSync(destPublic, { recursive: true, force: true });

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

copyDir(srcDist, destPublic);
console.log(`Synced Vite dist/ -> ${destPublic}`);
