import { useEffect, useRef, useState } from "react";
import Button from "./Button.jsx";
import "./UpdatePopup.css";

// Turns bytes into "45.2 MB"
function formatSize(bytes) {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

// The release notes come from GitHub as HTML. Pull out just the text, one line per point.
function notesToLines(html) {
    const page = new DOMParser().parseFromString(html || "", "text/html");
    const lines = [...page.querySelectorAll("p, li")].map((element) => element.textContent.trim());
    return lines.filter((line) => line.length > 0);
}

// Popup that appears when a new version of the game is on GitHub.
// Electron (main.js) does the checking and downloading. This only shows what's happening.
function UpdatePopup() {
    // step is one of: "hidden", "available", "downloading", "installing", "error"
    const [step, setStep] = useState("hidden");
    const [update, setUpdate] = useState(null);
    const [progress, setProgress] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");

    // Same as step, but readable inside the listeners below
    const stepRef = useRef(step);
    stepRef.current = step;

    useEffect(() => {
        // Only exists inside the Electron window, not in a normal browser
        const updates = window.game?.updates;
        if (!updates) {
            return;
        }

        const stopListening = [
            updates.onAvailable((info) => {
                setUpdate(info);
                setStep("available");
            }),
            updates.onProgress((info) => setProgress(info)),
            updates.onDownloaded(() => setStep("installing")),
            updates.onError((message) => {
                // Errors while nobody is looking (like no internet on startup) stay quiet
                if (stepRef.current === "downloading") {
                    setErrorMessage(message);
                    setStep("error");
                }
            }),
        ];
        return () => stopListening.forEach((stop) => stop());
    }, []);

    function startDownload() {
        setProgress(null);
        setStep("downloading");
        window.game.updates.download();
    }

    if (step === "hidden" || !update) {
        return null;
    }

    const notes = notesToLines(update.notes);
    const percent = progress ? Math.round(progress.percent) : 0;

    return (
        <div className="update-backdrop">
            <div className="update-panel" role="dialog" aria-label="Update available">
                {step === "available" && (
                    <>
                        <h3>Update available</h3>
                        <p className="update-version">
                            Version {update.version}
                            {update.size > 0 && <span> · {formatSize(update.size)}</span>}
                        </p>
                        {notes.length > 0 && (
                            <ul className="update-notes">
                                {notes.map((line, index) => (
                                    <li key={index}>{line}</li>
                                ))}
                            </ul>
                        )}
                        <div className="update-actions">
                            <Button variant="secondary" onClick={() => setStep("hidden")}>Later</Button>
                            <Button onClick={startDownload}>Update now</Button>
                        </div>
                    </>
                )}

                {step === "downloading" && (
                    <>
                        <h3>Downloading version {update.version}</h3>
                        <div className="update-bar">
                            <div className="update-bar-fill" style={{ width: `${percent}%` }} />
                        </div>
                        <p className="update-version">
                            {progress
                                ? `${formatSize(progress.transferred)} of ${formatSize(progress.total)} (${percent}%)`
                                : "Starting..."}
                        </p>
                    </>
                )}

                {step === "installing" && (
                    <>
                        <h3>Installing the update</h3>
                        <p className="update-version">The game will close and open again by itself.</p>
                    </>
                )}

                {step === "error" && (
                    <>
                        <h3>Update failed</h3>
                        <p className="update-error">{errorMessage}</p>
                        <p className="update-version">Check your internet and try again from Settings.</p>
                        <div className="update-actions">
                            <Button variant="secondary" onClick={() => setStep("hidden")}>Close</Button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default UpdatePopup;
