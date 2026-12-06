#!/usr/bin/env node
/**
 * Prepares Next.js standalone output for Electron Windows `.exe` packaging
 * by copying `.next/static` and `public` into `.next/standalone`.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const standaloneDir = path.join(root, ".next", "standalone");

if (!fs.existsSync(standaloneDir)) {
  throw new Error(".next/standalone not found. Run `npm run build` first.");
}

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

copyRecursive(
  path.join(root, ".next", "static"),
  path.join(standaloneDir, ".next", "static")
);
copyRecursive(path.join(root, "public"), path.join(standaloneDir, "public"));

// Remove any accidental .env* file from standalone bundle so secrets are NEVER baked into the .exe
for (const f of fs.readdirSync(standaloneDir)) {
  if (f.startsWith(".env")) {
    fs.rmSync(path.join(standaloneDir, f), { force: true });
  }
}

console.log("Prepared clean zero-secret Next.js standalone bundle for Electron.");
