const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("axisDesktop", {
  platform: "windows-electron",
  version: "1.2.0",
  signInWithGoogle: () => ipcRenderer.invoke("auth:google-signin"),
  checkUeHealth: () => ipcRenderer.invoke("ue:health"),
  verifyUeProject: (payload) => ipcRenderer.invoke("ue:verify", payload),
});
