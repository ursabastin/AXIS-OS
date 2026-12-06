const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("axisDesktop", {
  platform: "windows-electron",
  version: "2.3.0",
  signInWithGoogle: () => ipcRenderer.invoke("auth:google-signin"),
  checkUeHealth: () => ipcRenderer.invoke("ue:health"),
  verifyUeProject: (payload) => ipcRenderer.invoke("ue:verify", payload),
  minimizeWindow: () => ipcRenderer.invoke("window:minimize"),
  toggleMaximizeWindow: () => ipcRenderer.invoke("window:toggle-maximize"),
  isWindowMaximized: () => ipcRenderer.invoke("window:is-maximized"),
  closeWindow: () => ipcRenderer.invoke("window:close"),
});
