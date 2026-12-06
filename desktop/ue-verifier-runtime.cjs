const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

function detectInstalledUe58(engineDir) {
  const versionFile = path.join(engineDir, "Engine", "Build", "Build.version");
  if (!fs.existsSync(versionFile)) {
    return { found: false, engineDir };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(versionFile, "utf8"));
    return {
      found: true,
      engineDir,
      majorVersion: parsed.MajorVersion,
      minorVersion: parsed.MinorVersion,
      patchVersion: parsed.PatchVersion,
      versionString: `${parsed.MajorVersion ?? 0}.${parsed.MinorVersion ?? 0}.${parsed.PatchVersion ?? 0}`,
    };
  } catch {
    return { found: false, engineDir };
  }
}

function resolveSafeProjectRoot(projectsRoot, folderName) {
  const normalizedRoot = path.resolve(projectsRoot);
  if (!folderName || !String(folderName).trim()) return normalizedRoot;
  const candidate = path.resolve(normalizedRoot, String(folderName).trim());
  if (!candidate.startsWith(normalizedRoot)) {
    throw new Error("Path traversal blocked: folder must stay inside UE_PROJECTS_ROOT.");
  }
  return candidate;
}

function walkFiles(dir, maxDepth = 5, currentDepth = 0) {
  if (!fs.existsSync(dir) || currentDepth > maxDepth) return [];
  const results = [];
  let entries = [];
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

function wildcardToRegex(pattern) {
  const normalized = pattern.replace(/\\/g, "/");
  const escaped = normalized
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*/g, "___GLOBSTAR___")
    .replace(/\*/g, "[^/]*")
    .replace(/___GLOBSTAR___/g, ".*");
  return new RegExp(escaped + "$", "i");
}

function inspectUeProject(req, opts) {
  const checkedAt = new Date().toISOString();
  const engine = detectInstalledUe58(opts.engineDir);
  const missingChecks = [];
  const matchedAssets = [];

  if (req.requiresUe58 && (!engine.found || engine.majorVersion !== 5 || engine.minorVersion !== 8)) {
    missingChecks.push(`Unreal Engine 5.8 not detected at ${opts.engineDir}.`);
  }

  let projectFile;
  let projectEngineAssociation;

  if (!fs.existsSync(opts.projectsRoot)) {
    missingChecks.push(`Unreal Projects root does not exist: ${opts.projectsRoot}`);
  } else {
    const targetDir = resolveSafeProjectRoot(opts.projectsRoot, req.projectFolderName);
    const files = walkFiles(targetDir, 5);
    const startedAtMs = req.startedAtIso ? Date.parse(req.startedAtIso) : 0;

    const uproject = files.find((f) => f.toLowerCase().endsWith(".uproject"));
    if (!uproject) {
      missingChecks.push(`No .uproject found inside ${targetDir}.`);
    } else {
      projectFile = path.relative(opts.projectsRoot, uproject);
      try {
        const parsed = JSON.parse(fs.readFileSync(uproject, "utf8"));
        projectEngineAssociation = parsed.EngineAssociation || "unknown";
        if (req.requiresUe58 && !String(projectEngineAssociation).startsWith("5.8")) {
          missingChecks.push(`.uproject EngineAssociation is "${projectEngineAssociation}" (expected "5.8").`);
        }
      } catch {
        missingChecks.push(`Could not parse .uproject at ${projectFile}.`);
      }
    }

    const relFiles = files.map((f) => ({
      full: f,
      rel: path.relative(targetDir, f).replace(/\\/g, "/"),
    }));

    for (const pattern of req.requiredAssetPatterns || []) {
      const rx = wildcardToRegex(pattern);
      const match = relFiles.find((item) => {
        if (!rx.test(item.rel)) return false;
        if (startedAtMs > 0) {
          const stat = fs.statSync(item.full);
          return stat.mtimeMs >= startedAtMs - 60000;
        }
        return true;
      });
      if (match) matchedAssets.push(match.rel);
      else missingChecks.push(`Expected UE asset matching "${pattern}" not found.`);
    }

    if (req.requiresPackagedExe) {
      const exeMatch = relFiles.find(
        (item) =>
          item.rel.toLowerCase().endsWith(".exe") &&
          (item.rel.toLowerCase().includes("windows") || item.rel.toLowerCase().includes("build"))
      );
      if (exeMatch) matchedAssets.push(exeMatch.rel);
      else missingChecks.push("Packaged Windows .exe build not found inside project directory.");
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
  const receiptHash = crypto
    .createHmac("sha256", opts.sharedSecret)
    .update(JSON.stringify(unsigned))
    .digest("hex");

  return { ...unsigned, engine, receiptHash };
}

function startEmbeddedUeVerifier(envMap) {
  const port = Number(envMap.LOCAL_VERIFIER_PORT || "47891");
  const host = "127.0.0.1";
  const engineDir = envMap.UE_ENGINE_DIR || "C:\\Program Files\\Epic Games\\UE_5.8";
  const projectsRoot =
    envMap.UE_PROJECTS_ROOT ||
    path.join(process.env.USERPROFILE || "C:\\Users\\Public", "Documents", "Unreal Projects");
  const sharedSecret = envMap.LOCAL_VERIFIER_SHARED_SECRET || "axis-os-local-secret";

  const server = http.createServer((req, res) => {
    const origin = req.headers.origin;
    const allowedOrigin =
      origin && (origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:"))
        ? origin
        : "http://localhost:3478";
    res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Local-Verifier-Token");

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === "GET" && req.url === "/health") {
      const engine = detectInstalledUe58(engineDir);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          ok: true,
          host,
          port,
          engine,
          projectsRoot,
          projectsRootExists: fs.existsSync(projectsRoot),
        })
      );
      return;
    }

    if (req.method === "POST" && req.url === "/verify") {
      let raw = "";
      req.on("data", (chunk) => {
        raw += chunk;
        if (raw.length > 100000) req.destroy();
      });
      req.on("end", () => {
        try {
          const body = JSON.parse(raw);
          const report = inspectUeProject(body, { engineDir, projectsRoot, sharedSecret });
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify(report));
        } catch (err) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: err.message || "Invalid payload" }));
        }
      });
      return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
  });

  server.on("error", (err) => {
    // If port 47891 is already running externally, reuse it silently
    console.warn("Embedded UE Verifier notice:", err.message);
  });

  server.listen(port, host);
  return server;
}

module.exports = {
  detectInstalledUe58,
  inspectUeProject,
  startEmbeddedUeVerifier,
};
