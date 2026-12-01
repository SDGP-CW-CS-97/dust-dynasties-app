const { app, BrowserWindow, Menu } = require("electron");
const path = require("path");

const isDev = process.argv.includes("--dev");
const devUrl = "http://localhost:5173";

function createWindow() {
    const win = new BrowserWindow({
        width: 1280,
        height: 800,
        minWidth: 1024,
        minHeight: 640,
        title: "Dust & Dynasties",
        backgroundColor: "#101020",
    });

    // No File / Edit / View menu bar, like a real game
    Menu.setApplicationMenu(null);

    if (isDev) {
        // Crown icon for the window in dev mode. The installed app uses the icon inside the .exe
        win.setIcon(path.join(__dirname, "assets", "icon.png"));

        // If the page loads before Vite is ready, wait 1 second and try again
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
