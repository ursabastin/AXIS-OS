const { app, BrowserWindow, dialog, session, shell } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const { spawn } = require("node:child_process");
const { startEmbeddedUeVerifier } = require("./ue-verifier-runtime.cjs");

const INTERNAL_PORT = 3478;
const LOG_FILE = path.join(os.tmpdir(), "axisos-desktop.log");
let nextServerProc = null;
let verifierServer = null;
let mainWindow = null;

function log(msg) {
  try {
    fs.appendFileSync(LOG_FILE, `[${new Date().toISOString()}] ${msg}\n`);
  } catch {
    // ignore log errors
  }
}

function parseEnvFile(filePath) {
  const result = {};
  if (!fs.existsSync(filePath)) return result;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    result[k] = v;
  }
  return result;
}

/**
 * Loads personal `.env.local` strictly at runtime from local disk (never bundled in GitHub):
 * Priority: %APPDATA%\AxisOS\.env.local -> beside .exe -> repo root .env.local
 */
function loadRuntimeEnv() {
  const execDir = path.dirname(process.execPath);
  const candidates = [
    path.join(app.getPath("userData"), ".env.local"),
    path.join(execDir, ".env.local"),
    path.join(execDir, "..", "..", ".env.local"),
    path.join(process.cwd(), ".env.local"),
    path.join(__dirname, "..", ".env.local"),
  ];
  let merged = {};
  for (const candidate of candidates.reverse()) {
    if (fs.existsSync(candidate)) {
      log(`Loading env from ${candidate}`);
      merged = { ...merged, ...parseEnvFile(candidate) };
    }
  }
  return merged;
}

function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const poll = () => {
      const req = http.get(url, (res) => {
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`Timed out waiting for AxisOS server at ${url}`));
          return;
        }
        setTimeout(poll, 250);
      });
    };
    poll();
  });
}

function resolveStandaloneServerPath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, "standalone", "server.js");
  }
  return path.join(__dirname, "..", ".next", "standalone", "server.js");
}

function resolveNodeBinary() {
  if (app.isPackaged) {
    const bundled = path.join(
      process.resourcesPath,
      "runtime",
      process.platform === "win32" ? "node.exe" : "node"
    );
    if (fs.existsSync(bundled)) return bundled;
  }
  return "node";
}

async function startNextServer(runtimeEnv) {
  const serverJs = resolveStandaloneServerPath();
  if (!fs.existsSync(serverJs)) {
    throw new Error(`Standalone Next.js server not found at ${serverJs}`);
  }

  const nodeBin = resolveNodeBinary();
  log(`Spawning Next.js standalone with ${nodeBin} -> ${serverJs}`);

  nextServerProc = spawn(nodeBin, [serverJs], {
    cwd: path.dirname(serverJs),
    windowsHide: true,
    env: {
      ...process.env,
      ...runtimeEnv,
      NODE_ENV: "production",
      HOSTNAME: "127.0.0.1",
      PORT: String(INTERNAL_PORT),
    },
    stdio: "pipe",
  });

  nextServerProc.stdout?.on("data", (d) => log(`[Next stdout] ${d.toString().trim()}`));
  nextServerProc.stderr?.on("data", (d) => log(`[Next stderr] ${d.toString().trim()}`));
  nextServerProc.on("exit", (code) => log(`Next server exited with code ${code}`));

  await waitForServer(`http://127.0.0.1:${INTERNAL_PORT}/api/health/config`);
  log("Next.js standalone server is READY.");
}

async function createWindow() {
  log("=== AxisOS Desktop Boot ===");
  const runtimeEnv = loadRuntimeEnv();
  verifierServer = startEmbeddedUeVerifier(runtimeEnv);
  log("Embedded UE 5.8 Verifier started on 127.0.0.1:47891.");

  // Strip Electron/AxisOS tokens from User-Agent so Google OAuth accepts the popup cleanly
  const cleanUa = session.defaultSession
    .getUserAgent()
    .replace(/\s*Electron\/\S+/g, "")
    .replace(/\s*AxisOS\/\S+/g, "");
  session.defaultSession.setUserAgent(cleanUa);

  // Use localhost (authorized by Firebase Auth by default, unlike 127.0.0.1)
  const targetUrl =
    runtimeEnv.AXIS_OS_DESKTOP_URL || `http://localhost:${INTERNAL_PORT}`;

  if (!runtimeEnv.AXIS_OS_DESKTOP_URL) {
    await startNextServer(runtimeEnv);
  }

  mainWindow = new BrowserWindow({
    width: 1380,
    height: 880,
    minWidth: 1024,
    minHeight: 700,
    title: "AxisOS — Personal Execution & UE 5.8 Learning OS",
    backgroundColor: "#F8F9FA",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Allow Firebase Google OAuth popups (starts with about:blank -> firebaseapp.com -> accounts.google.com)
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    const isAuthPopup =
      !url ||
      url === "about:blank" ||
      url.startsWith("https://accounts.google.com") ||
      url.startsWith("https://accounts.youtube.com") ||
      url.startsWith("https://apis.google.com") ||
      url.includes(".firebaseapp.com") ||
      url.startsWith("http://127.0.0.1:") ||
      url.startsWith("http://localhost:");

    if (isAuthPopup) {
      log(`Allowing in-app auth popup: ${url || "about:blank"}`);
      return {
        action: "allow",
        overrideBrowserWindowOptions: {
          width: 520,
          height: 680,
          autoHideMenuBar: true,
          backgroundColor: "#FFFFFF",
          webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
          },
        },
      };
    }
    shell.openExternal(url);
    return { action: "deny" };
  });

  await mainWindow.loadURL(targetUrl);
  log(`Loaded ${targetUrl} in BrowserWindow.`);
}

app.whenReady().then(createWindow).catch((err) => {
  const msg = err instanceof Error ? err.stack || err.message : String(err);
  log(`FATAL BOOT ERROR: ${msg}`);
  dialog.showErrorBox("AxisOS Startup Error", msg);
  app.quit();
});

app.on("before-quit", () => {
  if (nextServerProc) {
    try {
      nextServerProc.kill();
    } catch {
      // ignore
    }
    nextServerProc = null;
  }
  if (verifierServer) {
    verifierServer.close();
    verifierServer = null;
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
