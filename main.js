const { app, BrowserWindow, Menu, ipcMain, screen, protocol } = require("electron");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const { Readable } = require("stream");
const { autoUpdater } = require("electron-updater");

const isDev = process.argv.includes("--dev");
const devUrl = "http://localhost:5173";

// The installed game loads its pages from app://game/ instead of a file path.
// That way image paths like "/assets/bg-title.png" work the same as in npm run dev.
const buildFolder = path.join(__dirname, "build");
protocol.registerSchemesAsPrivileged([
    { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

// What kind of file each ending is, so the window knows how to use it
const FILE_TYPES = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".png": "image/png",
    ".webp": "image/webp",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mp3": "audio/mpeg",
    ".m4a": "audio/mp4",
    ".wav": "audio/wav",
};

// Sends one file from the build folder. Videos ask for it in pieces ("bytes 1000 to 5000")
// so they can start playing straight away and skip around, so pieces are supported too.
function sendFile(filePath, rangeHeader) {
    let size;
    try {
        size = fs.statSync(filePath).size;
    } catch {
        return new Response("Not found", { status: 404 });
    }

    const headers = {
        "Content-Type": FILE_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream",
        "Accept-Ranges": "bytes",
    };

    // A piece of the file, like "bytes=1000-5000" or "bytes=1000-"
    const range = /bytes=(\d*)-(\d*)/.exec(rangeHeader || "");
    if (range && size > 0) {
        let start = range[1] === "" ? size - Number(range[2]) : Number(range[1]);
        let end = range[1] !== "" && range[2] !== "" ? Number(range[2]) : size - 1;
        start = Math.max(0, start);
        end = Math.min(end, size - 1);
        if (start > end) {
            return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
        }
        const piece = fs.createReadStream(filePath, { start, end });
        return new Response(Readable.toWeb(piece), {
            status: 206,
            headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
        });
    }

    // The whole file
    return new Response(Readable.toWeb(fs.createReadStream(filePath)), {
        status: 200,
        headers: { ...headers, "Content-Length": String(size) },
    });
}

function serveGameFiles() {
    protocol.handle("app", (request) => {
        const urlPath = decodeURIComponent(new URL(request.url).pathname);
        const filePath = path.join(buildFolder, path.normalize(urlPath === "/" ? "/index.html" : urlPath));

        // Only ever hand out files from inside the build folder
        if (!filePath.startsWith(buildFolder + path.sep)) {
            return new Response("Not found", { status: 404 });
        }
        return sendFile(filePath, request.headers.get("range"));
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
    setupFullscreen(win);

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

// ----- Accounts and save data -----
// For now everything is saved in a file on this PC (in the game's data folder).
// Later this gets swapped for the real database. The pages won't need to change.
const crypto = require("crypto");
const saveFile = () => path.join(app.getPath("userData"), "save.json");

function readSave() {
    try {
        return JSON.parse(fs.readFileSync(saveFile(), "utf8"));
    } catch {
        return { users: {}, current: null };
    }
}

function writeSave(save) {
    fs.writeFileSync(saveFile(), JSON.stringify(save, null, 2));
}

// Passwords are never saved as they are, only scrambled (hashed) with a random salt
function hashPassword(password, salt) {
    return crypto.scryptSync(password, salt, 64).toString("hex");
}

// The account details the pages are allowed to see (no password stuff)
function publicUser(user) {
    if (!user) return null;
    const { salt, hash, ...rest } = user;
    return rest;
}

ipcMain.handle("account-register", (event, { name, id, password }) => {
    const save = readSave();
    const key = String(id || "").trim().toLowerCase();
    name = String(name || "").trim();

    if (!name || !key || !password) return { error: "Please fill in every box." };
    if (password.length < 6) return { error: "Your realm key needs at least 6 characters." };
    if (save.users[key]) return { error: "A Dynast with that email or phone already exists." };
    const nameTaken = Object.values(save.users).some((u) => u.name.toLowerCase() === name.toLowerCase());
    if (nameTaken) return { error: "That dynast name is already taken." };

    const salt = crypto.randomBytes(16).toString("hex");
    save.users[key] = { name, id: key, salt, hash: hashPassword(password, salt), grade: null, kingdom: null, progress: {} };
    save.current = key;
    writeSave(save);
    return { user: publicUser(save.users[key]) };
});

ipcMain.handle("account-login", (event, { id, password }) => {
    const save = readSave();
    const key = String(id || "").trim().toLowerCase();
    const user = save.users[key];
    const ok = user && crypto.timingSafeEqual(Buffer.from(user.hash, "hex"), Buffer.from(hashPassword(password || "", user.salt), "hex"));
    if (!ok) return { error: "Wrong email, phone or password." };

    save.current = key;
    writeSave(save);
    return { user: publicUser(user) };
});

// Who is logged in right now (so you stay logged in after closing the game)
ipcMain.handle("account-current", () => {
    const save = readSave();
    return publicUser(save.users[save.current]);
});

ipcMain.handle("account-logout", () => {
    const save = readSave();
    save.current = null;
    writeSave(save);
});

// Save the grade, kingdom or chapter progress of whoever is logged in
ipcMain.handle("account-update", (event, changes) => {
    const save = readSave();
    const user = save.users[save.current];
    if (!user) return null;

    // New dynast name: must be filled in, not too long, and nobody else can have it
    if (changes.name !== undefined) {
        const name = String(changes.name).trim();
        if (!name) return { error: "Your dynast name can't be empty." };
        if (name.length > 20) return { error: "Keep your dynast name to 20 characters or less." };
        const taken = Object.values(save.users).some((u) => u !== user && u.name.toLowerCase() === name.toLowerCase());
        if (taken) return { error: "That dynast name is already taken." };
        user.name = name;
    }
    if (changes.about !== undefined) user.about = String(changes.about).slice(0, 200);
    // Profile picture, already shrunk to a small round image by the page
    if (changes.avatar !== undefined) {
        const avatar = changes.avatar;
        if (avatar !== null && !(typeof avatar === "string" && avatar.startsWith("data:image/") && avatar.length < 500000)) {
            return { error: "That picture couldn't be saved. Try a different one." };
        }
        user.avatar = avatar;
    }
    if (changes.grade !== undefined) user.grade = changes.grade;
    if (changes.kingdom !== undefined) user.kingdom = changes.kingdom;
    if (changes.progress) user.progress = { ...user.progress, ...changes.progress };
    writeSave(save);
    return publicUser(user);
});

// ----- Fullscreen (F11, like Minecraft) -----
// Remembered between launches in settings.json
const settingsFile = () => path.join(app.getPath("userData"), "settings.json");

function readSettings() {
    try {
        return JSON.parse(fs.readFileSync(settingsFile(), "utf8"));
    } catch {
        return {};
    }
}

function writeSettings(changes) {
    fs.writeFileSync(settingsFile(), JSON.stringify({ ...readSettings(), ...changes }, null, 2));
}

function setupFullscreen(win) {
    if (readSettings().fullscreen) win.setFullScreen(true);

    // F11 switches fullscreen on and off
    win.webContents.on("before-input-event", (event, input) => {
        if (input.type === "keyDown" && input.key === "F11") {
            event.preventDefault();
            win.setFullScreen(!win.isFullScreen());
        }
    });

    // Tell the page, so it can hide the title bar, and remember the choice
    const changed = () => {
        writeSettings({ fullscreen: win.isFullScreen() });
        if (!win.isDestroyed()) win.webContents.send("window:fullscreen", win.isFullScreen());
    };
    win.on("enter-full-screen", changed);
    win.on("leave-full-screen", changed);
}

ipcMain.handle("fullscreen-get", (event) => BrowserWindow.fromWebContents(event.sender)?.isFullScreen() ?? false);
ipcMain.handle("fullscreen-set", (event, on) => {
    BrowserWindow.fromWebContents(event.sender)?.setFullScreen(Boolean(on));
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
