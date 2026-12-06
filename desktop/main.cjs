const { app, BrowserWindow, shell } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const http = require("node:http");
const { spawn } = require("node:child_process");
const { startEmbeddedUeVerifier } = require("./ue-verifier-runtime.cjs");

const INTERNAL_PORT = 3478;
let nextServerProc = null;
let verifierServer = null;
let mainWindow = null;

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
  const candidates = [
    path.join(app.getPath("userData"), ".env.local"),
    path.join(path.dirname(process.execPath), ".env.local"),
    path.join(process.cwd(), ".env.local"),
    path.join(__dirname, "..", ".env.local"),
  ];
  let merged = {};
  for (const candidate of candidates.reverse()) {
    if (fs.existsSync(candidate)) {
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
        setTimeout(poll, 300);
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

async function startNextServer(runtimeEnv) {
  const serverJs = resolveStandaloneServerPath();
  if (!fs.existsSync(serverJs)) {
    throw new Error(
      `Standalone Next.js server not found at ${serverJs}. Run 'npm run build:win' first.`
    );
  }

  nextServerProc = spawn(process.execPath, [serverJs], {
    cwd: path.dirname(serverJs),
    env: {
      ...process.env,
      ...runtimeEnv,
      ELECTRON_RUN_AS_NODE: "1",
      NODE_ENV: "production",
      HOSTNAME: "127.0.0.1",
      PORT: String(INTERNAL_PORT),
    },
    stdio: "pipe",
  });

  nextServerProc.stderr?.on("data", (d) => {
    console.error("[AxisOS Next]", d.toString());
  });

  await waitForServer(`http://127.0.0.1:${INTERNAL_PORT}/api/health/config`);
}

async function createWindow() {
  const runtimeEnv = loadRuntimeEnv();
  verifierServer = startEmbeddedUeVerifier(runtimeEnv);

  const targetUrl =
    runtimeEnv.AXIS_OS_DESKTOP_URL || `http://127.0.0.1:${INTERNAL_PORT}`;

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

  // Allow Firebase Google OAuth popups in-app; open unrelated external links in default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (
      url.startsWith("https://accounts.google.com") ||
      url.includes(".firebaseapp.com/__/auth/") ||
      url.startsWith("http://127.0.0.1:") ||
      url.startsWith("http://localhost:")
    ) {
      return {
        action: "allow",
        overrideBrowserWindowOptions: {
          width: 520,
          height: 680,
          autoHideMenuBar: true,
          backgroundColor: "#FFFFFF",
        },
      };
    }
    shell.openExternal(url);
    return { action: "deny" };
  });

  await mainWindow.loadURL(targetUrl);
}

app.whenReady().then(createWindow).catch((err) => {
  console.error("AxisOS Desktop startup failed:", err);
  app.quit();
});

app.on("before-quit", () => {
  if (nextServerProc) {
    nextServerProc.kill();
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
