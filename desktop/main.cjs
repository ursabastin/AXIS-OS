const { app, BrowserWindow, Menu, ipcMain, session, shell } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const http = require("node:http");
const crypto = require("node:crypto");
const { detectInstalledUe58, inspectUeProject } = require("./ue-verifier-runtime.cjs");

const STATIC_PORT = 47890;
let staticServer = null;
let mainWindow = null;

// Pending one-shot System Browser Google Sign-In state
let pendingAuth = null;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
};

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
      merged = { ...merged, ...parseEnvFile(candidate) };
    }
  }
  return merged;
}

/**
 * Preserve true `http://localhost:47890` Origin/Referer so YouTube's postMessage API
 * (playVideo / pauseVideo / seekTo / getCurrentTime) matches window.location.origin cleanly.
 * Only injects a fallback Referer if a request lacks one.
 */
function configureYouTubeEmbedHeaders() {
  const filter = {
    urls: [
      "https://*.youtube-nocookie.com/*",
      "https://*.youtube.com/*",
      "https://*.googlevideo.com/*",
    ],
  };
  session.defaultSession.webRequest.onBeforeSendHeaders(filter, (details, callback) => {
    const headers = { ...details.requestHeaders };
    if (!headers["Referer"]) {
      headers["Referer"] = `http://localhost:${STATIC_PORT}/`;
    }
    callback({ requestHeaders: headers });
  });
}

/**
 * Zero-dependency 3ms static file server for Vite `dist/` on http://localhost:47890
 * (strictly bound to 127.0.0.1). Gives Electron a real Firebase-authorized `localhost`
 * origin AND hosts the one-shot `/__desktop_auth_callback` endpoint for real Chrome OAuth.
 */
function startStaticServer(distDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlObj = new URL(req.url || "/", `http://localhost:${STATIC_PORT}`);

      // One-shot OAuth token callback from user's real Chrome/Edge browser
      if (req.method === "POST" && urlObj.pathname === "/__desktop_auth_callback") {
        let raw = "";
        req.on("data", (chunk) => {
          raw += chunk;
          if (raw.length > 50_000) req.destroy();
        });
        req.on("end", () => {
          try {
            const body = JSON.parse(raw);
            if (!pendingAuth || !body.nonce || body.nonce !== pendingAuth.nonce || !body.idToken) {
              res.writeHead(403, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ ok: false, error: "Invalid or expired auth nonce." }));
              return;
            }
            const resolver = pendingAuth.resolve;
            clearTimeout(pendingAuth.timer);
            pendingAuth = null;
            resolver({ ok: true, idToken: body.idToken });

            if (mainWindow) {
              if (mainWindow.isMinimized()) mainWindow.restore();
              mainWindow.focus();
            }

            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true }));
          } catch {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: false }));
          }
        });
        return;
      }

      // Serve Vite `dist/` static files
      let reqPath = decodeURIComponent(urlObj.pathname);
      if (reqPath === "/") reqPath = "/index.html";
      const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, "");
      let fullPath = path.join(distDir, safePath);

      if (!fullPath.startsWith(distDir) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        fullPath = path.join(distDir, "index.html");
      }

      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, {
        "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
        "Cache-Control": "no-cache",
      });
      fs.createReadStream(fullPath).pipe(res);
    });

    server.on("error", reject);
    server.listen(STATIC_PORT, "127.0.0.1", () => resolve(server));
  });
}

function registerIpcHandlers(runtimeEnv) {
  const engineDir = runtimeEnv.UE_ENGINE_DIR || "C:\\Program Files\\Epic Games\\UE_5.8";
  const projectsRoot =
    runtimeEnv.UE_PROJECTS_ROOT ||
    path.join(process.env.USERPROFILE || "C:\\Users\\Public", "Documents", "Unreal Projects");
  const sharedSecret = runtimeEnv.LOCAL_VERIFIER_SHARED_SECRET || "axis-os-ipc-secret";

  ipcMain.handle("ue:health", async () => {
    const engine = detectInstalledUe58(engineDir);
    return {
      ok: true,
      engine,
      projectsRoot,
      projectsRootExists: fs.existsSync(projectsRoot),
    };
  });

  ipcMain.handle("ue:verify", async (_event, payload) => {
    return inspectUeProject(payload, { engineDir, projectsRoot, sharedSecret });
  });

  ipcMain.handle("window:minimize", () => {
    mainWindow?.minimize();
  });

  ipcMain.handle("window:toggle-maximize", () => {
    if (!mainWindow) return false;
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
      return false;
    }
    mainWindow.maximize();
    return true;
  });

  ipcMain.handle("window:is-maximized", () => {
    return Boolean(mainWindow?.isMaximized());
  });

  ipcMain.handle("window:close", () => {
    mainWindow?.close();
  });

  // Opens user's real Chrome/Edge browser to complete Google Sign-In cleanly (zero Electron popup bugs!)
  ipcMain.handle("auth:google-signin", async () => {
    if (pendingAuth) {
      clearTimeout(pendingAuth.timer);
      pendingAuth.resolve({ ok: false, error: "Superseded by a new sign-in attempt." });
      pendingAuth = null;
    }

    const nonce = crypto.randomBytes(24).toString("hex");
    const bridgeUrl = `http://localhost:${STATIC_PORT}/?desktop_auth=1&nonce=${nonce}`;

    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        if (pendingAuth && pendingAuth.nonce === nonce) {
          pendingAuth = null;
          resolve({ ok: false, error: "Google Sign-In timed out after 3 minutes." });
        }
      }, 180_000);

      pendingAuth = { nonce, resolve, timer };
      shell.openExternal(bridgeUrl);
    });
  });
}

async function createWindow() {
  const runtimeEnv = loadRuntimeEnv();
  const distDir = path.join(__dirname, "..", "dist");

  configureYouTubeEmbedHeaders();
  registerIpcHandlers(runtimeEnv);
  staticServer = await startStaticServer(distDir);

  mainWindow = new BrowserWindow({
    width: 1380,
    height: 880,
    minWidth: 1024,
    minHeight: 700,
    frame: false,
    title: "AxisOS",
    backgroundColor: "#FAF9F7",
    icon: path.join(__dirname, "..", "build", "icon.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  Menu.setApplicationMenu(null);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    // Keep YouTube embed click-throughs blocked inside Learning Studio (ACCI OS pattern)
    if (/youtube\.com|youtu\.be/i.test(url)) {
      return { action: "deny" };
    }
    shell.openExternal(url);
    return { action: "deny" };
  });

  await mainWindow.loadURL(`http://localhost:${STATIC_PORT}/`);
}

app.whenReady().then(() => {
  createWindow().catch((err) => {
    console.error("AxisOS Desktop failed:", err);
    app.quit();
  });

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      void createWindow();
    }
  });
});

app.on("before-quit", () => {
  if (staticServer) {
    staticServer.close();
    staticServer = null;
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
