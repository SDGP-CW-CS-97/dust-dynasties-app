const { contextBridge, ipcRenderer } = require("electron");

// Lets a page listen for a message from Electron. Returns a function that stops listening.
function listen(channel, callback) {
    const handler = (event, data) => callback(data);
    ipcRenderer.on(channel, handler);
    return () => ipcRenderer.removeListener(channel, handler);
}

// The safe bridge between the React pages and Electron.
// Pages can't touch the computer directly. They can only use what's listed here,
// for example window.game.getVersion() or window.game.updates.check().
contextBridge.exposeInMainWorld("game", {
    getVersion: () => ipcRenderer.invoke("get-version"),
    uninstall: () => ipcRenderer.invoke("uninstall"),

    updates: {
        check: () => ipcRenderer.invoke("update-check"),
        download: () => ipcRenderer.invoke("update-download"),
        onAvailable: (callback) => listen("update:available", callback),
        onNone: (callback) => listen("update:none", callback),
        onProgress: (callback) => listen("update:progress", callback),
        onDownloaded: (callback) => listen("update:downloaded", callback),
        onError: (callback) => listen("update:error", callback),
    },
});
