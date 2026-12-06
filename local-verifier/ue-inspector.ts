import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export interface UeBuildVersionInfo {
  found: boolean;
  engineDir: string;
  majorVersion?: number;
  minorVersion?: number;
  patchVersion?: number;
  versionString?: string;
}

export interface LocalVerificationRequest {
  moduleId: string;
  projectFolderName?: string;
  startedAtIso?: string;
  requiresUe58: boolean;
  requiredAssetPatterns?: string[];
  requiresPackagedExe?: boolean;
}

export interface LocalVerificationReport {
  passed: boolean;
  checkedAt: string;
  engine: UeBuildVersionInfo;
  projectFile?: string;
  projectEngineAssociation?: string;
  matchedAssets: string[];
  missingChecks: string[];
  receiptHash: string;
}

export function detectInstalledUe58(
  engineDir = process.env.UE_ENGINE_DIR || "C:\\Program Files\\Epic Games\\UE_5.8"
): UeBuildVersionInfo {
  const versionFile = path.join(engineDir, "Engine", "Build", "Build.version");
  if (!fs.existsSync(versionFile)) {
    return { found: false, engineDir };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(versionFile, "utf8")) as {
      MajorVersion?: number;
      MinorVersion?: number;
      PatchVersion?: number;
    };
    const versionString = `${parsed.MajorVersion ?? 0}.${parsed.MinorVersion ?? 0}.${parsed.PatchVersion ?? 0}`;
    return {
      found: true,
      engineDir,
      majorVersion: parsed.MajorVersion,
      minorVersion: parsed.MinorVersion,
      patchVersion: parsed.PatchVersion,
      versionString,
    };
  } catch {
    return { found: false, engineDir };
  }
}

/**
 * Safely resolves a project folder strictly inside `projectsRoot` (prevents path traversal).
 */
export function resolveSafeProjectRoot(projectsRoot: string, folderName?: string): string {
  const normalizedRoot = path.resolve(projectsRoot);
  if (!folderName || !folderName.trim()) {
    return normalizedRoot;
  }
  const candidate = path.resolve(normalizedRoot, folderName.trim());
  if (!candidate.startsWith(normalizedRoot)) {
    throw new Error("Path traversal blocked: project folder must stay inside UE_PROJECTS_ROOT.");
  }
  return candidate;
}

function walkFiles(dir: string, maxDepth = 5, currentDepth = 0): string[] {
  if (!fs.existsSync(dir) || currentDepth > maxDepth) return [];
  const results: string[] = [];
  let entries: fs.Dirent[] = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  for (const entry of entries) {
    if (
      entry.name === "Intermediate" ||
      entry.name === "DerivedDataCache" ||
      entry.name === "Saved" ||
      entry.name === ".git"
    ) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, maxDepth, currentDepth + 1));
    } else {
      results.push(full);
    }
  }
  return results;
}

function wildcardToRegex(pattern: string): RegExp {
  const normalized = pattern.replace(/\\/g, "/");
  const escaped = normalized
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*/g, "___GLOBSTAR___")
    .replace(/\*/g, "[^/]*")
    .replace(/___GLOBSTAR___/g, ".*");
  return new RegExp(escaped + "$", "i");
}

export function signLocalReceipt(payload: object, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(JSON.stringify(payload))
    .digest("hex");
}

export function inspectUeProjectForModule(
  req: LocalVerificationRequest,
  options: {
    engineDir: string;
    projectsRoot: string;
    sharedSecret: string;
  }
): LocalVerificationReport {
  const checkedAt = new Date().toISOString();
  const engine = detectInstalledUe58(options.engineDir);
  const missingChecks: string[] = [];
  const matchedAssets: string[] = [];

  if (req.requiresUe58 && (!engine.found || engine.majorVersion !== 5 || engine.minorVersion !== 8)) {
    missingChecks.push(
      `Unreal Engine 5.8 installation not detected at ${options.engineDir}.`
    );
  }

  let projectFile: string | undefined;
  let projectEngineAssociation: string | undefined;

  if (!fs.existsSync(options.projectsRoot)) {
    missingChecks.push(`Unreal Projects root directory does not exist: ${options.projectsRoot}`);
  } else {
    const targetDir = resolveSafeProjectRoot(options.projectsRoot, req.projectFolderName);
    const files = walkFiles(targetDir, 5);
    const startedAtMs = req.startedAtIso ? Date.parse(req.startedAtIso) : 0;

    // 1. Check .uproject file & EngineAssociation
    const uproject = files.find((f) => f.toLowerCase().endsWith(".uproject"));
    if (!uproject) {
      missingChecks.push(`No .uproject file found inside ${targetDir}.`);
    } else {
      projectFile = path.relative(options.projectsRoot, uproject);
      try {
        const parsed = JSON.parse(fs.readFileSync(uproject, "utf8")) as {
          EngineAssociation?: string;
        };
        projectEngineAssociation = parsed.EngineAssociation ?? "unknown";
        if (req.requiresUe58 && !projectEngineAssociation.startsWith("5.8")) {
          missingChecks.push(
            `.uproject EngineAssociation is "${projectEngineAssociation}" (expected "5.8").`
          );
        }
      } catch {
        missingChecks.push(`Could not parse .uproject JSON at ${projectFile}.`);
      }
    }

    // 2. Check required UE assets (.uasset, .umap, etc.)
    const relFiles = files.map((f) => ({
      full: f,
      rel: path.relative(targetDir, f).replace(/\\/g, "/"),
    }));

    for (const pattern of req.requiredAssetPatterns ?? []) {
      const rx = wildcardToRegex(pattern);
      const match = relFiles.find((item) => {
        if (!rx.test(item.rel)) return false;
        if (startedAtMs > 0) {
          const stat = fs.statSync(item.full);
          return stat.mtimeMs >= startedAtMs - 60_000; // 1m clock slack
        }
        return true;
      });
      if (match) {
        matchedAssets.push(match.rel);
      } else {
        missingChecks.push(`Expected UE asset matching "${pattern}" not found (or not updated).`);
      }
    }

    // 3. Check packaged Windows .exe build if required
    if (req.requiresPackagedExe) {
      const exeMatch = relFiles.find(
        (item) =>
          item.rel.toLowerCase().endsWith(".exe") &&
          (item.rel.toLowerCase().includes("windows") || item.rel.toLowerCase().includes("build"))
      );
      if (exeMatch) {
        matchedAssets.push(exeMatch.rel);
      } else {
        missingChecks.push("Packaged Windows .exe build not found inside project directory.");
      }
    }
  }

  const passed = missingChecks.length === 0;
  const unsigned = {
    moduleId: req.moduleId,
    passed,
    checkedAt,
    projectFile,
    projectEngineAssociation,
    matchedAssets,
    missingChecks,
  };
  const receiptHash = signLocalReceipt(unsigned, options.sharedSecret);

  return {
    ...unsigned,
    engine,
    receiptHash,
  };
}
