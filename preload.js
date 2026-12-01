const { contextBridge, ipcRenderer } = require("electron");

// The safe bridge between the React pages and Electron.
// Pages can't touch the computer directly. They can only use what's listed here,
// as window.game.getVersion() and window.game.uninstall().
contextBridge.exposeInMainWorld("game", {
    getVersion: () => ipcRenderer.invoke("get-version"),
    uninstall: () => ipcRenderer.invoke("uninstall"),
});
