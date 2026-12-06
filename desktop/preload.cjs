const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("axisDesktop", {
  platform: "windows-electron",
  version: "1.0.0",
});
