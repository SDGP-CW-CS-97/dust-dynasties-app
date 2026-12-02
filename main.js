const { app, BrowserWindow, Menu, ipcMain, screen, protocol, net } = require("electron");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const { pathToFileURL } = require("url");
const { autoUpdater } = require("electron-updater");

const isDev = process.argv.includes("--dev");
const devUrl = "http://localhost:5173";

// The installed game loads its pages from app://game/ instead of a file path.
// That way image paths like "/assets/bg-title.png" work the same as in npm run dev.
const buildFolder = path.join(__dirname, "build");
protocol.registerSchemesAsPrivileged([
    { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

function serveGameFiles() {
    protocol.handle("app", (request) => {
        const urlPath = decodeURIComponent(new URL(request.url).pathname);
        const filePath = path.join(buildFolder, path.normalize(urlPath === "/" ? "/index.html" : urlPath));

        // Only ever hand out files from inside the build folder
        if (!filePath.startsWith(buildFolder + path.sep)) {
            return new Response("Not found", { status: 404 });
        }
        return net.fetch(pathToFileURL(filePath).toString());
    });
}

// Smallest the window can get, so the pages inside don't break.
// Anything bigger is fine, including maximised.
const MIN_WIDTH = 1024;
const MIN_HEIGHT = 640;

// Same colours as the title bar in src/components/TitleBar.css
const TITLE_BAR_COLOR = "#0B0B18";
const TITLE_BAR_SYMBOLS = "#E3C888";
const TITLE_BAR_HEIGHT = 32;

function createWindow() {
    // Start at 1280 x 800, or smaller if the screen is smaller than that
    const screenSize = screen.getPrimaryDisplay().workAreaSize;

    const win = new BrowserWindow({
        width: Math.min(1280, screenSize.width),
        height: Math.min(800, screenSize.height),
        minWidth: MIN_WIDTH,
        minHeight: MIN_HEIGHT,
        title: "Dust & Dynasties",
        backgroundColor: "#101020",

        // Hide the normal Windows title bar and use our own one (like Discord).
        // Windows still draws the minimise, maximise and close buttons, in our colours.
        titleBarStyle: "hidden",
        titleBarOverlay: {
            color: TITLE_BAR_COLOR,
            symbolColor: TITLE_BAR_SYMBOLS,
            height: TITLE_BAR_HEIGHT,
        },

        // preload.js is the safe bridge between the React pages and Electron
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
        },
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
        win.loadURL("app://game/index.html");

        // Check for a new version a few seconds after the game opens
        win.webContents.once("did-finish-load", () => {
            setTimeout(() => checkForUpdates(win), 3000);
        });
    }
}

// ----- Auto-update -----
// New versions come from the GitHub Releases page. The game asks first, then
// downloads, installs quietly and restarts itself.
autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = false;

let updateWindow = null;
let manualCheck = false;

function sendToPage(channel, data) {
    if (updateWindow && !updateWindow.isDestroyed()) {
        updateWindow.webContents.send(channel, data);
    }
}

function checkForUpdates(win) {
    updateWindow = win;
    autoUpdater.checkForUpdates().catch(() => {
        // No internet or GitHub is down: just skip it, the game still works
    });
}

autoUpdater.on("update-available", (info) => {
    manualCheck = false;
    const installer = info.files && info.files[0];
    sendToPage("update:available", {
        version: info.version,
        notes: typeof info.releaseNotes === "string" ? info.releaseNotes : "",
        size: installer ? installer.size : 0,
    });
});

autoUpdater.on("update-not-available", () => {
    // Only tell the page when the player pressed "Check for updates" themselves
    if (manualCheck) {
        sendToPage("update:none");
    }
    manualCheck = false;
});

autoUpdater.on("download-progress", (progress) => {
    sendToPage("update:progress", {
        percent: progress.percent,
        transferred: progress.transferred,
        total: progress.total,
    });
});

autoUpdater.on("update-downloaded", () => {
    sendToPage("update:downloaded");
    // Give the page a moment to show "Installing", then close, install quietly and reopen
    setTimeout(() => autoUpdater.quitAndInstall(true, true), 1500);
});

autoUpdater.on("error", (error) => {
    sendToPage("update:error", error ? error.message : "Unknown error");
    manualCheck = false;
});

// "Check for updates" button in Settings
ipcMain.handle("update-check", (event) => {
    if (!app.isPackaged) {
        return "dev";
    }
    manualCheck = true;
    checkForUpdates(BrowserWindow.fromWebContents(event.sender));
    return "checking";
});

// "Update now" button in the update popup
ipcMain.handle("update-download", () => {
    autoUpdater.downloadUpdate().catch(() => {
        // The "error" event above already tells the page
    });
});

// The pages ask for the version number to show it in Settings
ipcMain.handle("get-version", () => app.getVersion());

// The Uninstall button in Settings. Starts the uninstaller and closes the game.
ipcMain.handle("uninstall", () => {
    // In npm run dev there is nothing installed to remove
    if (!app.isPackaged) {
        return "dev";
    }

    // The uninstaller sits in the same folder as the game's .exe
    const uninstaller = path.join(path.dirname(process.execPath), "Uninstall Dust & Dynasties.exe");
    if (!fs.existsSync(uninstaller)) {
        return "missing";
    }

    // Start it on its own so it keeps running after the game closes
    spawn(uninstaller, [], { detached: true, stdio: "ignore" }).unref();
    app.quit();
    return "started";
});

app.whenReady().then(() => {
    serveGameFiles();
    createWindow();
});

app.on("window-all-closed", () => {
    app.quit();
});
