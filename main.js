const { app, BrowserWindow } = require("electron");
const path = require("path");

const isDev = process.argv.includes("--dev");
const devUrl = "http://localhost:5173";

function createWindow() {
    const win = new BrowserWindow({
        width: 1280,
        height: 800,
    });

    if (isDev) {
        win.webContents.on("did-fail-load", () => {
            setTimeout(() => win.loadURL(devUrl), 1000);
        });

        win.loadURL(devUrl);
    } else {
        win.loadFile(path.join(__dirname, "build", "index.html"));
    }
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
    app.quit();
});
