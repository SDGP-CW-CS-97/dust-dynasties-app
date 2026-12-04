import { useCallback, useEffect, useRef, useState } from "react";
import { useAccount } from "../context/AccountContext.jsx";
import { FACES, PORTRAITS, characterImage } from "../data/scenePlays.js";
import { holdMusic } from "../audio/sound.js";
import "./ScenePlayer.css";

// Plays one scene as an animated story: intro, then each line of dialogue with the characters
// talking, moving and reacting. The script (faces, moves, clips) comes from src/data/scenePlays.js.

const TYPE_SPEED = 30; // ms per letter
const ARRIVAL_STEPS = [
    // [step name, ms from the start]. Lined up with the portal sound in the arrival audio.
    ["world", 4000],
    ["portal", 4700],
    ["flash", 5900],
    ["arrived", 6900],
    ["walk", 7500],
    ["done", 9500],
];
// Scenes where both are already there: title clip, then fade into the world
const togetherSteps = (length = 4000) => [
    ["world", length - 900],
    ["done", length + 900],
];

// Small fireflies drifting over the scene. Fixed positions so they look the same every time.
const MOTES = Array.from({ length: 22 }, (_, i) => {
    const r = (n) => ((Math.sin((i + 1) * 9301 + n * 49297) + 1) / 2) % 1;
    return {
        left: `${(r(1) * 100).toFixed(1)}%`,
        top: `${(15 + r(2) * 60).toFixed(1)}%`,
        size: `${(0.18 + r(3) * 0.22).toFixed(2)}cqw`,
        duration: `${(8 + r(4) * 8).toFixed(1)}s`,
        delay: `${(-r(5) * 14).toFixed(1)}s`,
    };
});

// Gently turns a sound's volume up or down. A new fade on the same sound replaces the old one.
function fadeVolume(audio, to, ms) {
    if (!audio) return;
    const id = (audio.fadeId = (audio.fadeId || 0) + 1);
    const from = audio.volume;
    const start = performance.now();
    const step = (now) => {
        if (audio.fadeId !== id) return;
        const t = Math.min(1, (now - start) / ms);
        audio.volume = Math.min(1, Math.max(0, from + (to - from) * t));
        if (t < 1) requestAnimationFrame(step);
        else if (to === 0) audio.pause();
    };
    requestAnimationFrame(step);
}

function loadImage(src) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => (img.decode ? img.decode().then(resolve, resolve) : resolve());
        img.onerror = resolve;
        img.src = src;
    });
}

export default function ScenePlayer({ scene, play, skipIntro = false, onDone }) {
    const { user } = useAccount();
    const [phase, setPhase] = useState("loading"); // loading, intro, play, leaving
    const [introStep, setIntroStep] = useState(skipIntro ? "done" : "title");
    const [index, setIndex] = useState(0);
    const [typed, setTyped] = useState(0);
    const [instant, setInstant] = useState(false); // show the line in full straight away (after Back)
    const [cutawayOn, setCutawayOn] = useState(false);
    const [walking, setWalking] = useState(false);
    const [muted, setMuted] = useState(() => {
        try {
            return localStorage.getItem("dd-muted") === "1";
        } catch {
            return false;
        }
    });

    const boxRef = useRef(null);
    const [size, setSize] = useState({ width: 0, height: 0 });
    const titleRef = useRef(null);
    const clipRefs = useRef({});
    const arrivalRef = useRef(null);
    const ambienceRef = useRef(null);
    const timers = useRef([]);

    const line = scene.lines[index];
    const config = play.lines[index] || {};
    const speaker = line?.speaker?.toLowerCase() === "chitra" ? "chitra" : "knight";
    const text = line?.text ?? "";
    const isLast = index === scene.lines.length - 1;
    const typing = phase === "play" && typed < text.length;
    const [flap, setFlap] = useState(false);
    // Mouth shuts on pauses after punctuation, so it doesn't keep talking through a full stop
    const pausing = /[,.!?;:]/.test(text[typed - 1] || "");
    const mouthOpen = typing && typed > 0 && flap && !pausing;

    const faces = {
        knight: config.knight || (speaker === "knight" ? "talking" : "listening"),
        chitra: config.chitra || (speaker === "chitra" ? "talking" : "listening"),
    };
    const speakerName = speaker === "chitra" ? "Chitra" : user?.name || "You";
    const inPlay = phase === "play" || phase === "leaving";
    const arrival = play.intro?.type === "arrival";
    const knightHere = arrival ? ["flash", "arrived", "walk", "done"].includes(introStep) : introStep !== "title";
    const chitraHere = arrival ? ["walk", "done"].includes(introStep) : introStep !== "title";

    const clearTimers = () => {
        timers.current.forEach(clearTimeout);
        timers.current = [];
    };
    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

    // Menu music fades out while the scene plays, and comes back for the questions
    useEffect(() => holdMusic(), []);

    // ----- Fit the 16:9 stage into whatever space the window gives us -----
    useEffect(() => {
        const box = boxRef.current;
        if (!box) return;
        const fit = () => {
            const style = getComputedStyle(box);
            const w = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
            const h = box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
            const width = Math.max(0, Math.floor(Math.min(w, (h * 16) / 9)));
            setSize({ width, height: Math.floor((width * 9) / 16) });
        };
        fit();
        const observer = new ResizeObserver(fit);
        observer.observe(box);
        return () => observer.disconnect();
    }, []);

    // ----- Sound -----
    useEffect(() => {
        const ambience = new Audio(play.ambience);
        ambience.loop = true;
        ambience.volume = 0;
        ambienceRef.current = ambience;
        if (play.intro?.sound) {
            const arrival = new Audio(play.intro.sound);
            arrival.volume = 0.75;
            arrivalRef.current = arrival;
        }
        return () => {
            ambience.pause();
            arrivalRef.current?.pause();
        };
    }, [play]);

    useEffect(() => {
        if (ambienceRef.current) ambienceRef.current.muted = muted;
        if (arrivalRef.current) arrivalRef.current.muted = muted;
        try {
            localStorage.setItem("dd-muted", muted ? "1" : "0");
        } catch {
            /* storage not available, that's fine */
        }
    }, [muted]);

    const startAmbience = useCallback(() => {
        const ambience = ambienceRef.current;
        if (!ambience || !ambience.paused) return;
        ambience.play().catch(() => {});
        fadeVolume(ambience, 0.4, 2500);
    }, []);

    // ----- Load every picture first, so nothing pops in half drawn -----
    useEffect(() => {
        let cancelled = false;
        const pictures = [play.background, PORTRAITS.knight, PORTRAITS.chitra];
        for (const who of Object.keys(FACES)) {
            for (const pair of Object.values(FACES[who])) pair.forEach((p) => pictures.push(characterImage(who, p)));
        }
        const timeout = new Promise((resolve) => setTimeout(resolve, 8000));
        Promise.race([Promise.all(pictures.map(loadImage)), timeout]).then(() => {
            if (!cancelled) setPhase(skipIntro ? "play" : "intro");
        });
        return () => {
            cancelled = true;
        };
    }, [play, skipIntro]);

    // ----- Intro -----
    useEffect(() => {
        if (phase !== "intro") return;
        const title = titleRef.current;
        if (title) {
            title.currentTime = 0;
            title.play().catch(() => {});
        }
        arrivalRef.current?.play().catch(() => {});
        if (!play.intro?.sound) startAmbience();

        const steps = play.intro?.type === "arrival" ? ARRIVAL_STEPS : togetherSteps(play.intro?.length);
        for (const [step, at] of steps) {
            later(() => {
                setIntroStep(step);
                if (step === "walk") {
                    setWalking(true);
                    later(() => setWalking(false), 1800);
                }
                if (step === "arrived" || (step === "world" && play.intro?.type !== "arrival")) startAmbience();
                if (step === "done") setPhase("play");
            }, at);
        }
        return clearTimers;
    }, [phase, play, startAmbience]);

    function skip() {
        clearTimers();
        titleRef.current?.pause();
        fadeVolume(arrivalRef.current, 0, 600);
        startAmbience();
        setWalking(false);
        setIntroStep("done");
        setPhase("play");
    }

    // When we skip straight into the story (revisiting it), still start the sound
    useEffect(() => {
        if (phase === "play") startAmbience();
    }, [phase, startAmbience]);

    // ----- Typing the line out -----
    const typedRef = useRef(0);
    typedRef.current = typed;
    useEffect(() => {
        if (phase !== "play" || instant) return; // after Back the whole line is already showing
        let timer;
        const tick = () => {
            // Stops by itself if Next already filled in the whole line
            if (typedRef.current >= text.length) return;
            const count = typedRef.current + 1;
            typedRef.current = count;
            setTyped(count);
            if (count >= text.length) return;
            const char = text[count - 1];
            const wait = /[.!?]/.test(char) ? 320 : /[,;:]/.test(char) ? 150 : TYPE_SPEED;
            timer = setTimeout(tick, wait);
        };
        // Small breath before the line starts so the speaker's reaction lands first
        timer = setTimeout(tick, 260);
        return () => clearTimeout(timer);
    }, [phase, index, instant, text]);

    // ----- Mouth: opens and closes at a natural talking speed (about 7 times a second) -----
    useEffect(() => {
        if (!typing) {
            setFlap(false);
            return;
        }
        let open = false;
        let timer;
        const step = () => {
            open = !open;
            setFlap(open);
            timer = setTimeout(step, open ? 120 + Math.random() * 60 : 85 + Math.random() * 55);
        };
        step();
        return () => clearTimeout(timer);
    }, [typing, index]);

    // ----- Cutaway clips -----
    useEffect(() => {
        if (phase !== "play" || !config.cutaway) {
            setCutawayOn(false);
            return;
        }
        const timer = setTimeout(() => setCutawayOn(true), instant ? 0 : config.cutaway.delay ?? 0);
        return () => clearTimeout(timer);
    }, [phase, index, instant, config.cutaway]);

    const pauseTimers = useRef([]);
    useEffect(() => {
        // Cancel pauses still waiting from the last line, so they can't stop the clip that's playing now
        pauseTimers.current.forEach(clearTimeout);
        pauseTimers.current = [];
        const active = cutawayOn ? config.cutaway?.clip : null;
        Object.entries(clipRefs.current).forEach(([src, video]) => {
            if (!video) return;
            if (src === active) {
                video.currentTime = 0;
                video.play().catch(() => {});
            } else if (!video.paused) {
                // Let it fade out before stopping it
                pauseTimers.current.push(setTimeout(() => video.pause(), 800));
            }
        });
    }, [cutawayOn, config.cutaway]);

    // ----- Moving through the lines -----
    const next = useCallback(() => {
        if (phase === "intro") return;
        if (phase !== "play") return;
        if (typed < text.length) {
            setTyped(text.length);
            return;
        }
        if (isLast) {
            setPhase("leaving");
            fadeVolume(ambienceRef.current, 0, 500);
            setTimeout(onDone, 500);
            return;
        }
        setInstant(false);
        setTyped(0);
        setIndex((i) => i + 1);
    }, [phase, typed, text.length, isLast, onDone]);

    const back = useCallback(() => {
        if (phase !== "play" || index === 0) return;
        setInstant(true);
        setTyped(9999);
        setIndex((i) => i - 1);
    }, [phase, index]);

    useEffect(() => {
        const onKey = (e) => {
            const onButton = e.target?.closest?.("button");
            if (e.key === "Escape" && phase === "intro") skip();
            else if ((e.key === " " || e.key === "Enter") && !onButton) {
                e.preventDefault();
                next();
            } else if (e.key === "ArrowRight") next();
            else if (e.key === "ArrowLeft") back();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    });

    // ----- Camera: leans toward whoever is talking -----
    let camera = 0;
    if (phase === "play" && !cutawayOn) camera = speaker === "knight" ? 1.4 : -1.4;
    const zoom = phase === "play" && config.zoom ? config.zoom : 1;

    const motion = phase === "play" ? config.motion || "speak" : null;
    const clips = play.lines.map((l) => l.cutaway?.clip).filter(Boolean);
    const sun = play.sun || { x: 50, y: 40 };

    const stageClass = [
        "sp-stage",
        arrival ? "sp-intro--arrival" : "sp-intro--together",
        `sp-step--${introStep}`,
        phase === "play" || phase === "leaving" ? "is-playing" : "",
        phase === "leaving" ? "is-leaving" : "",
        cutawayOn ? "is-cutaway" : "",
    ].join(" ");

    return (
        <div className="sp" ref={boxRef}>
            <div
                className={stageClass}
                style={{ width: size.width, height: size.height }}
                onClick={(e) => {
                    if (!e.target.closest("button")) next();
                }}
            >
                {/* The world: background, light and the characters, all moving with the camera */}
                <div className="sp-bg" style={{ transform: `translateX(${camera * 0.45}%) scale(${zoom})` }}>
                    <img className="sp-bg__img" src={play.background} alt="" draggable="false" />
                </div>
                <div className="sp-sun" style={{ left: `${sun.x}%`, top: `${sun.y}%` }} />
                {(play.glows || []).map((g, i) => (
                    <div key={i} className="sp-ember" style={{ left: `${g.x}%`, top: `${g.y}%`, width: `${g.size || 20}%`, transform: `translateX(${camera * 0.45}%)` }} />
                ))}
                <div className="sp-mist" />

                <div className="sp-cast" style={{ transform: `translateX(${camera}%) scale(${1 + (zoom - 1) * 0.6})` }}>
                        {arrival && (
                            <div className={`sp-portal ${["portal", "flash"].includes(introStep) ? "is-open" : ""} ${introStep === "arrived" ? "is-closing" : ""}`}>
                                <div className="sp-portal__glow" />
                                <div className="sp-portal__swirl" />
                                <div className="sp-portal__core" />
                                <div className="sp-portal__ring" />
                            </div>
                        )}
                        <Character
                            who="knight"
                            face={faces.knight}
                            here={knightHere}
                            speaking={inPlay && speaker === "knight"}
                            talking={typing && speaker === "knight"}
                            mouthOpen={speaker === "knight" && mouthOpen}
                            motion={speaker === "knight" ? motion : null}
                            lean={phase === "play" && speaker === "knight" && config.motion === "lean"}
                            lineKey={index}
                            inPlay={inPlay}
                        />
                        <Character
                            who="chitra"
                            face={faces.chitra}
                            here={chitraHere}
                            walking={walking}
                            speaking={inPlay && speaker === "chitra"}
                            talking={typing && speaker === "chitra"}
                            mouthOpen={speaker === "chitra" && mouthOpen}
                            motion={speaker === "chitra" ? motion : null}
                            lean={false}
                            lineKey={index}
                            inPlay={inPlay}
                        />
                </div>

                <div className="sp-motes" aria-hidden="true">
                    {MOTES.map((m, i) => (
                        <span
                            key={i}
                            style={{ left: m.left, top: m.top, width: m.size, height: m.size, animationDuration: `${m.duration}, 3.2s`, animationDelay: `${m.delay}, ${m.delay}` }}
                        />
                    ))}
                </div>

                {/* Clips from the animation, shown during some lines */}
                {clips.map((src) => (
                    <video
                        key={src}
                        ref={(el) => (clipRefs.current[src] = el)}
                        className={`sp-clip ${cutawayOn && config.cutaway?.clip === src ? "is-on" : ""}`}
                        src={src}
                        muted
                        playsInline
                        preload="auto"
                        onEnded={() => {
                            // Some clips hand back to the characters when they finish
                            if (config.cutaway?.clip === src && config.cutaway.back) setCutawayOn(false);
                        }}
                    />
                ))}

                <div className="sp-flash" style={{ "--fx": "22%", "--fy": "48%" }} />
                <div className="sp-vignette" />

                {/* Title card at the very start */}
                {play.intro?.clip && !skipIntro && (
                    <video ref={titleRef} className="sp-title" src={play.intro.clip} muted playsInline preload="auto" />
                )}

                <div className="sp-letterbox sp-letterbox--top" />
                <div className="sp-letterbox sp-letterbox--bottom" />

                {phase === "loading" && <div className="sp-loading">Preparing the scene…</div>}

                <div className="sp-controls">
                    <button type="button" className="sp-icon-btn" onClick={() => setMuted(!muted)} aria-label={muted ? "Turn sound on" : "Turn sound off"} title={muted ? "Sound off" : "Sound on"}>
                        {muted ? <SoundOffIcon /> : <SoundOnIcon />}
                    </button>
                    {phase === "intro" && (
                        <button type="button" className="sp-skip" onClick={skip}>
                            Skip intro ›
                        </button>
                    )}
                </div>

                {/* Dialogue box */}
                {line && (
                    <div className="sp-box" aria-live="polite">
                        <div className="sp-box__portrait" key={speaker}>
                            <img src={PORTRAITS[speaker]} alt="" draggable="false" />
                        </div>
                        <div className="sp-box__body">
                            <p className="sp-box__name">
                                <span>{speakerName}</span>
                                <span className="sp-box__count">
                                    {index + 1} / {scene.lines.length}
                                </span>
                            </p>
                            <p className="sp-box__text">
                                <span>{text.slice(0, typed)}</span>
                                <span className="sp-box__ghost">{text.slice(typed)}</span>
                            </p>
                        </div>
                        <div className="sp-box__nav">
                            <button type="button" className={`sp-next ${typing ? "" : "is-ready"}`} onClick={next}>
                                {isLast && !typing ? "Answer the questions" : "Next"} <span aria-hidden="true">›</span>
                            </button>
                            <button type="button" className="sp-back" onClick={back} disabled={index === 0}>
                                ‹ Back
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// Little moves a character can make at the start of a line
const MOVES = {
    speak: { frames: [{ transform: "translateY(0)" }, { transform: "translateY(-1.3%)", offset: 0.35 }, { transform: "translateY(0)" }], ms: 520, easing: "ease-out" },
    shake: {
        frames: [
            { transform: "translateX(0) rotate(0)" },
            { transform: "translateX(-0.9%) rotate(-0.9deg)", offset: 0.18 },
            { transform: "translateX(0.9%) rotate(0.9deg)", offset: 0.4 },
            { transform: "translateX(-0.7%) rotate(-0.7deg)", offset: 0.62 },
            { transform: "translateX(0.4%) rotate(0.4deg)", offset: 0.82 },
            { transform: "translateX(0) rotate(0)" },
        ],
        ms: 950,
        easing: "ease-in-out",
    },
    nod: {
        frames: [
            { transform: "translateY(0) rotate(0)" },
            { transform: "translateY(1%) rotate(0.7deg)", offset: 0.25 },
            { transform: "translateY(0) rotate(0)", offset: 0.5 },
            { transform: "translateY(0.8%) rotate(0.6deg)", offset: 0.75 },
            { transform: "translateY(0) rotate(0)" },
        ],
        ms: 1100,
        easing: "ease-in-out",
        delay: 250,
    },
    lean: { frames: [{ transform: "translateY(0)" }, { transform: "translateY(-0.8%)", offset: 0.4 }, { transform: "translateY(0)" }], ms: 600, easing: "ease-out" },
};

// One character: every face is drawn on top of each other and only the current one shows,
// so swapping faces and flapping the mouth is instant with no flicker.
function Character({ who, face, here, walking, speaking, talking, mouthOpen, motion, lean, lineKey, inPlay }) {
    const motionRef = useRef(null);

    useEffect(() => {
        const move = MOVES[motion];
        const el = motionRef.current;
        if (!move || !el?.animate) return;
        const animation = el.animate(move.frames, { duration: move.ms, easing: move.easing, delay: move.delay || 0 });
        return () => animation.cancel();
    }, [motion, lineKey]);

    const className = [
        "sp-char",
        `sp-char--${who}`,
        here ? "is-here" : "",
        walking ? "is-walking" : "",
        speaking ? "is-speaking" : "",
        inPlay && !speaking ? "is-listening" : "",
        lean ? "is-leaning" : "",
    ].join(" ");

    return (
        <div className={className}>
            <div className="sp-char__pose">
                <div className="sp-char__motion" ref={motionRef}>
                    <div className={`sp-char__breathe ${talking ? "is-talking" : ""}`}>
                        {Object.entries(FACES[who]).map(([name, [closed, open]]) => {
                            const on = name === face;
                            return (
                                <div key={name} className={`sp-face ${on ? "is-on" : ""}`}>
                                    <img className="sp-face__img is-on" src={characterImage(who, closed)} alt="" draggable="false" />
                                    {open && <img className={`sp-face__img sp-face__mouth ${on && mouthOpen ? "is-on" : ""}`} src={characterImage(who, open)} alt="" draggable="false" />}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}

function SoundOnIcon() {
    return (
        <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" fill="currentColor" stroke="none" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" />
        </svg>
    );
}

function SoundOffIcon() {
    return (
        <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" fill="currentColor" stroke="none" />
            <path d="M16 9.5l5 5M21 9.5l-5 5" />
        </svg>
    );
}
