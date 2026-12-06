import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import {
  detectInstalledUe58,
  inspectUeProjectForModule,
  type LocalVerificationRequest,
} from "./ue-inspector";

function loadEnvLocal(): Record<string, string> {
  const envPath = path.join(process.cwd(), ".env.local");
  const out: Record<string, string> = {};
  if (!fs.existsSync(envPath)) return out;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    out[trimmed.slice(0, eq).trim()] = trimmed
      .slice(eq + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
  }
  return out;
}

const env = { ...loadEnvLocal(), ...process.env };
const PORT = Number(env.LOCAL_VERIFIER_PORT || "47891");
const HOST = "127.0.0.1"; // Strictly localhost only — never exposed to LAN
const SHARED_SECRET = env.LOCAL_VERIFIER_SHARED_SECRET || "local-dev-secret-change-me";
const ENGINE_DIR = env.UE_ENGINE_DIR || "C:\\Program Files\\Epic Games\\UE_5.8";
const PROJECTS_ROOT =
  env.UE_PROJECTS_ROOT || path.join(env.USERPROFILE || "C:\\Users\\Public", "Documents", "Unreal Projects");

function setCors(res: http.ServerResponse, origin?: string) {
  const allowedOrigin =
    origin && (origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:"))
      ? origin
      : "http://localhost:3000";
  res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Local-Verifier-Token");
}

const server = http.createServer((req, res) => {
  setCors(res, req.headers.origin);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === "GET" && req.url === "/health") {
    const engine = detectInstalledUe58(ENGINE_DIR);
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        ok: true,
        host: HOST,
        port: PORT,
        engine,
        projectsRoot: PROJECTS_ROOT,
        projectsRootExists: fs.existsSync(PROJECTS_ROOT),
      })
    );
    return;
  }

  if (req.method === "POST" && req.url === "/verify") {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 100_000) req.destroy();
    });
    req.on("end", () => {
      try {
        const body = JSON.parse(raw) as LocalVerificationRequest;
        const report = inspectUeProjectForModule(body, {
          engineDir: ENGINE_DIR,
          projectsRoot: PROJECTS_ROOT,
          sharedSecret: SHARED_SECRET,
        });
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(report));
      } catch (err) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            error: err instanceof Error ? err.message : "Invalid verification payload",
          })
        );
      }
    });
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(PORT, HOST, () => {
  const engine = detectInstalledUe58(ENGINE_DIR);
  console.log(`AxisOS Local UE 5.8 Verifier running on http://${HOST}:${PORT}`);
  console.log(
    `Detected UE Engine: ${engine.found ? engine.versionString : "NOT FOUND"} (${ENGINE_DIR})`
  );
  console.log(`Unreal Projects Root: ${PROJECTS_ROOT}`);
});
