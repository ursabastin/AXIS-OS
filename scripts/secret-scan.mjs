#!/usr/bin/env node
/**
 * Zero-Secret Git Audit: verifies no API keys, private keys, or forbidden secret files
 * are tracked in Git before pushing to GitHub.
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const FORBIDDEN_FILENAMES = [
  /^\.env(\..+)?$/i,
  /\.firebaserc$/i,
  /firestore\.rules$/i,
  /storage\.rules$/i,
  /service-account.*\.json$/i,
  /adminsdk.*\.json$/i,
  /\.local-token$/i,
];

const ALLOWED_EXACT = new Set([".env.example", ".firebaserc.example"]);

const SECRET_PATTERNS = [
  { name: "Google/Firebase API Key", regex: /AIza[0-9A-Za-z_-]{35}/g },
  { name: "Private Key PEM", regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  { name: "GitHub PAT", regex: /ghp_[0-9A-Za-z]{36}/g },
  { name: "Generic Bearer/Sk Key", regex: /\bsk-[0-9A-Za-z]{20,}\b/g },
];

let trackedFiles = [];
try {
  const out = execSync("git ls-files", { encoding: "utf8" });
  trackedFiles = out
    .split(/\r?\n/)
    .map((f) => f.trim())
    .filter(Boolean);
} catch {
  console.error("Not a git repository yet. Run `git init` first.");
  process.exit(1);
}

const findings = [];

for (const file of trackedFiles) {
  const base = path.basename(file);
  if (!ALLOWED_EXACT.has(base)) {
    for (const pat of FORBIDDEN_FILENAMES) {
      if (pat.test(base)) {
        findings.push(`Forbidden secret file tracked in Git: ${file}`);
      }
    }
  }

  const fullPath = path.join(process.cwd(), file);
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) continue;
  const content = fs.readFileSync(fullPath, "utf8");
  for (const { name, regex } of SECRET_PATTERNS) {
    regex.lastIndex = 0;
    if (regex.test(content)) {
      findings.push(`Potential ${name} detected in tracked file: ${file}`);
    }
  }
}

if (findings.length > 0) {
  console.error("SECRET SCAN FAILED:\n" + findings.map((f) => `  - ${f}`).join("\n"));
  process.exit(1);
}

console.log(`Zero-secret scan PASSED (${trackedFiles.length} tracked files checked).`);
