const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  selectFile: () => ipcRenderer.invoke("select-file"),
  deleteFile: (filePath) => ipcRenderer.invoke("delete-file", filePath),
  onProgress: (callback) =>
    ipcRenderer.on("delete-progress", (event, data) => callback(data)),
  verifySignature: (certContent, keyContent) => ipcRenderer.invoke("verify-signature", certContent, keyContent),
});
