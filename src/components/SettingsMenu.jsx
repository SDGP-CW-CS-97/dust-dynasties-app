import { useEffect, useRef, useState } from "react";
import Button from "./Button.jsx";
import { useFullscreen } from "./TitleBar.jsx";
import { getSoundSettings, onSoundSettings, setSoundSettings } from "../audio/sound.js";
import "./SettingsMenu.css";

// Gear icon in the bottom-left corner, and the settings panel it opens.
// window.game comes from preload.js. It only exists inside the Electron window.
function SettingsMenu() {
    const [open, setOpen] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const [message, setMessage] = useState("");
    const [version, setVersion] = useState("");
    const [updateMessage, setUpdateMessage] = useState("");
    const checking = useRef(false);
    const fullscreen = useFullscreen();
    const [sound, setSound] = useState(getSoundSettings);
    useEffect(() => onSoundSettings(setSound), []);

    // Ask Electron for the version number once, when the app starts
    useEffect(() => {
        if (window.game) {
            window.game.getVersion().then(setVersion);
        }
    }, []);

    // Answers to "Check for updates". If there IS an update, the update popup takes over.
    useEffect(() => {
        const updates = window.game?.updates;
        if (!updates) {
            return;
        }
        const stopListening = [
            updates.onNone(() => {
                checking.current = false;
                setUpdateMessage("You're on the latest version.");
            }),
            updates.onAvailable(() => {
                checking.current = false;
                closePanel();
            }),
            updates.onError(() => {
                if (checking.current) {
                    checking.current = false;
                    setUpdateMessage("Couldn't check for updates. Check your internet and try again.");
                }
            }),
        ];
        return () => stopListening.forEach((stop) => stop());
    }, []);

    async function checkForUpdates() {
        const result = window.game ? await window.game.updates.check() : "dev";
        if (result === "dev") {
            setUpdateMessage("Updates only work in the installed game, not in npm run dev.");
        } else {
            checking.current = true;
            setUpdateMessage("Checking...");
        }
    }

    // Esc closes the panel
    useEffect(() => {
        function handleKey(event) {
            if (event.key === "Escape") {
                closePanel();
            }
        }
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, []);

    function closePanel() {
        setOpen(false);
        setConfirming(false);
        setMessage("");
        setUpdateMessage("");
    }

    async function uninstall() {
        const result = window.game ? await window.game.uninstall() : "dev";

        // If it worked, the game closes by itself, so only the problems need a message
        setConfirming(false);
        if (result === "dev") {
            setMessage("Uninstall only works in the installed game, not in npm run dev.");
        } else if (result === "missing") {
            setMessage("Couldn't find the uninstaller. Remove the game from Windows Settings > Apps instead.");
        }
    }

    return (
        <>
            <button className="settings-button" onClick={() => setOpen(true)} title="Settings" aria-label="Settings">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                    <circle cx="12" cy="12" r="3" />
                </svg>
            </button>

            {open && (
                // Clicking the dark area outside the panel closes it
                <div className="settings-backdrop" onClick={closePanel}>
                    <div className="settings-panel" onClick={(event) => event.stopPropagation()}>
                        {confirming ? (
                            <>
                                <h3>Are you sure?</h3>
                                <p>This will remove Dust &amp; Dynasties and all its data from this computer.</p>
                                <div className="settings-actions">
                                    <Button variant="secondary" onClick={() => setConfirming(false)}>Cancel</Button>
                                    <button className="danger-button" onClick={uninstall}>Uninstall</button>
                                </div>
                            </>
                        ) : (
                            <>
                                <h3>Settings</h3>
                                <p className="settings-version">Version {version || "dev"}</p>
                                <div className="settings-sound">
                                    <div className="settings-row">
                                        <span>Music</span>
                                        <button
                                            className={`settings-toggle ${sound.musicOn ? "is-on" : ""}`}
                                            onClick={() => setSoundSettings({ musicOn: !sound.musicOn })}
                                            role="switch"
                                            aria-checked={sound.musicOn}
                                            aria-label="Music"
                                        >
                                            <span />
                                        </button>
                                    </div>
                                    <input
                                        className="settings-slider"
                                        type="range"
                                        min="0"
                                        max="0.6"
                                        step="0.01"
                                        value={sound.musicVolume}
                                        disabled={!sound.musicOn}
                                        onChange={(e) => setSoundSettings({ musicVolume: Number(e.target.value) })}
                                        aria-label="Music volume"
                                    />
                                    <div className="settings-row">
                                        <span>Button sounds</span>
                                        <button
                                            className={`settings-toggle ${sound.clicksOn ? "is-on" : ""}`}
                                            onClick={() => setSoundSettings({ clicksOn: !sound.clicksOn })}
                                            role="switch"
                                            aria-checked={sound.clicksOn}
                                            aria-label="Button sounds"
                                        >
                                            <span />
                                        </button>
                                    </div>
                                </div>
                                <Button variant="secondary" onClick={() => window.game?.fullscreen.set(!fullscreen)}>
                                    {fullscreen ? "Exit fullscreen" : "Fullscreen"} (F11)
                                </Button>
                                <Button variant="secondary" onClick={checkForUpdates}>Check for updates</Button>
                                {updateMessage && <p className="settings-version">{updateMessage}</p>}
                                <button className="danger-button" onClick={() => setConfirming(true)}>
                                    Uninstall Dust &amp; Dynasties
                                </button>
                                {message && <p className="settings-message">{message}</p>}
                                <Button variant="secondary" onClick={closePanel}>Close</Button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}

export default SettingsMenu;
