// Menu music and button clicks for the whole game.
// Settings (music on/off, music volume, clicks on/off) are remembered on this computer.

const MUSIC_SRC = "/assets/audio/menu-music.m4a";
const CLICK_SRC = "/assets/audio/click.wav";
const FADE_MS = 1200;

function read(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
    } catch {
        return fallback;
    }
}

function write(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        /* storage not available, the setting just won't be remembered */
    }
}

let settings = {
    musicOn: read("dd-music-on", true),
    musicVolume: read("dd-music-volume", 0.25),
    clicksOn: read("dd-clicks-on", true),
};

const listeners = new Set();

export function getSoundSettings() {
    return settings;
}

export function onSoundSettings(callback) {
    listeners.add(callback);
    return () => listeners.delete(callback);
}

export function setSoundSettings(changes) {
    settings = { ...settings, ...changes };
    write("dd-music-on", settings.musicOn);
    write("dd-music-volume", settings.musicVolume);
    write("dd-clicks-on", settings.clicksOn);
    listeners.forEach((callback) => callback(settings));
    updateMusic();
}

// ----- Menu music -----
// Scenes "hold" the music while they play. When nothing holds it, it plays (if it's switched on).
let music = null;
let holds = 0;
let fadeId = 0;

function getMusic() {
    if (!music) {
        music = new Audio(MUSIC_SRC);
        music.loop = true;
        music.volume = 0;
    }
    return music;
}

function fadeTo(target, ms) {
    const audio = getMusic();
    const id = ++fadeId;
    const from = audio.volume;
    const start = performance.now();
    if (target > 0 && audio.paused) audio.play().catch(() => {});
    const step = (now) => {
        if (id !== fadeId) return;
        const t = Math.min(1, (now - start) / ms);
        audio.volume = Math.min(1, Math.max(0, from + (target - from) * t));
        if (t < 1) requestAnimationFrame(step);
        else if (target === 0) audio.pause();
    };
    requestAnimationFrame(step);
}

function updateMusic() {
    const shouldPlay = settings.musicOn && holds === 0;
    fadeTo(shouldPlay ? settings.musicVolume : 0, FADE_MS);
}

// A scene calls this when it starts. Call the function it returns when the scene ends.
export function holdMusic() {
    holds += 1;
    updateMusic();
    let released = false;
    return () => {
        if (released) return;
        released = true;
        holds = Math.max(0, holds - 1);
        updateMusic();
    };
}

// ----- Button clicks -----
// Uses Web Audio so the click plays instantly, even when buttons are pressed quickly.
let audioContext = null;
let clickBuffer = null;

async function loadClick() {
    try {
        audioContext = new AudioContext();
        const data = await (await fetch(CLICK_SRC)).arrayBuffer();
        clickBuffer = await audioContext.decodeAudioData(data);
    } catch {
        clickBuffer = null;
    }
}

function playClick() {
    if (!settings.clicksOn || !clickBuffer || !audioContext) return;
    if (audioContext.state === "suspended") audioContext.resume();
    const source = audioContext.createBufferSource();
    const gain = audioContext.createGain();
    gain.gain.value = 0.55;
    source.buffer = clickBuffer;
    source.connect(gain).connect(audioContext.destination);
    source.start();
}

// Call once when the app starts
let started = false;
export function startSound() {
    if (started) return;
    started = true;
    loadClick();

    // Any button or link in the game makes the click sound
    document.addEventListener(
        "pointerdown",
        (event) => {
            const target = event.target.closest?.("button, a, [role='button']");
            if (target && !target.disabled && target.getAttribute("aria-disabled") !== "true") playClick();
        },
        true,
    );

    // Windows only lets sound start after the player has clicked once, so try again then
    const kick = () => {
        audioContext?.resume();
        updateMusic();
        document.removeEventListener("pointerdown", kick, true);
        document.removeEventListener("keydown", kick, true);
    };
    document.addEventListener("pointerdown", kick, true);
    document.addEventListener("keydown", kick, true);

    updateMusic();
}
