const { app, BrowserWindow } = require("electron");
const path = require("path");

const isDev = process.argv.includes("--dev");

function createWindow() {
    const win = new BrowserWindow({
        width: 1280,
        height: 800,
    });

    if (isDev) {
        win.loadURL("http://localhost:5173");
    } else {
        win.loadFile(path.join(__dirname, "build", "index.html"));
    }
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
    app.quit();
});
