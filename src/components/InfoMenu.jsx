import { useEffect, useState } from "react";
import "./InfoMenu.css";

// The "i" button next to the settings gear: a quick overview of the app for the team and testers.
// To update what's done, change the lists below.

const FEATURES = [
    {
        group: "Must have",
        items: [
            ["Historical stories", "done", "Chapter 1, fully animated"],
            ["Quizzes with instant feedback", "done", "Multiple choice, true or false, pick all"],
            ["Sinhala, Tamil and English", "coming", ""],
        ],
    },
    {
        group: "Should have",
        items: [
            ["Accounts and saved progress", "done", "Saved on this computer for now"],
            ["Matching puzzles", "coming", ""],
            ["Timeline activities", "coming", ""],
        ],
    },
    {
        group: "Could have",
        items: [
            ["Extra animations", "done", "Started in Chapter 1"],
            ["Badges and achievements", "coming", ""],
            ["Online leaderboards", "coming", ""],
        ],
    },
];

const NOT_PLANNED = "Multiplayer, AR and a teacher portal are not part of this project.";

function InfoMenu() {
    const [open, setOpen] = useState(false);
    const [version, setVersion] = useState("");

    useEffect(() => {
        window.game?.getVersion().then(setVersion);
    }, []);

    useEffect(() => {
        if (!open) return;
        const onKey = (event) => event.key === "Escape" && setOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    return (
        <>
            <button className="info-button" onClick={() => setOpen(true)} title="About this app" aria-label="About this app">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <circle cx="12" cy="12" r="9.5" />
                    <path d="M12 11v6" />
                    <circle cx="12" cy="7.5" r="0.6" fill="currentColor" />
                </svg>
            </button>

            {open && (
                <div className="info-backdrop" onClick={() => setOpen(false)}>
                    <div className="info-panel" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="About Dust and Dynasties">
                        <header className="info-panel__head">
                            <h3>About Dust &amp; Dynasties</h3>
                            <span className="info-panel__version">Version {version || "dev"} · early build</span>
                        </header>

                        <p>
                            A Sri Lankan history adventure game for Grade 7 to 9 students. Players learn through animated stories,
                            quizzes and puzzles, join a kingdom and earn stars as they go.
                        </p>
                        <p>
                            This is an early version with the main features in place. More chapters and features are being added
                            in the coming sprints.
                        </p>

                        <h4>How it's built</h4>
                        <ul className="info-stack">
                            <li><b>Frontend</b> React with Vite, running as a desktop app with Electron</li>
                            <li><b>Backend</b> Node.js and Express API <span className="tag tag--coming">in progress</span></li>
                            <li><b>Database</b> MongoDB <span className="tag tag--coming">in progress</span></li>
                            <li><b>Saving</b> Until the database is ready, accounts and progress are saved on this computer</li>
                        </ul>

                        <h4>Features</h4>
                        <div className="info-features">
                            {FEATURES.map(({ group, items }) => (
                                <div key={group} className="info-group">
                                    <p className="info-group__name">{group}</p>
                                    {items.map(([name, status, note]) => (
                                        <div key={name} className="info-item">
                                            <span className={`tag tag--${status}`}>{status === "done" ? "Done" : "Coming"}</span>
                                            <span>
                                                {name}
                                                {note && <small> · {note}</small>}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                        <p className="info-note">{NOT_PLANNED}</p>

                        <h4>Credits</h4>
                        <ul className="info-stack">
                            <li><b>Music</b> "Medieval Ambient" by DeusLower (Pixabay)</li>
                            <li><b>Sounds</b> Button click by Aceeldon (Pixabay)</li>
                        </ul>

                        <p className="info-note">Tip: press F11 for fullscreen.</p>
                        <button className="info-close" onClick={() => setOpen(false)}>Close</button>
                    </div>
                </div>
            )}
        </>
    );
}

export default InfoMenu;
