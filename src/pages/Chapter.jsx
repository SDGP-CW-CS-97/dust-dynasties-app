import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Scene from "../components/Scene.jsx";
import ScenePlayer from "../components/ScenePlayer.jsx";
import { useAccount } from "../context/AccountContext.jsx";
import { getChapter } from "../data/content.js";
import { scenePlays } from "../data/scenePlays.js";
import { Stars } from "./Journey.jsx";
import "./Chapter.css";

// Stars for a score: 90%+ = 3, 60%+ = 2, anything above 0 = 1
function starsFor(score, total) {
    const percent = total ? score / total : 0;
    if (percent >= 0.9) return 3;
    if (percent >= 0.6) return 2;
    return percent > 0 ? 1 : 0;
}

// Plays one chapter: intro, then for each scene the story (video + dialogue) and its questions,
// then the chapter complete screen.
export default function Chapter() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, update } = useAccount();
    const chapter = getChapter(id);

    // step is "intro", "story", "quiz" or "done"
    const [step, setStep] = useState("intro");
    const [sceneIndex, setSceneIndex] = useState(0);
    // Questions answered right. A set, so a question only counts once even if they rewatch and answer again
    const [rightAnswers, setRightAnswers] = useState(new Set());
    // Scenes whose intro has been watched, so "Revisit the story" goes straight to the talking
    const [watched, setWatched] = useState(new Set());
    const score = rightAnswers.size;

    if (!chapter) {
        return (
            <Scene>
                <div className="chapter-center">
                    <p>That chapter doesn't exist.</p>
                    <Link to="/journey" className="gold-btn">Back to your journey</Link>
                </div>
            </Scene>
        );
    }

    const scene = chapter.scenes[sceneIndex];
    const total = chapter.scenes.reduce((sum, s) => sum + s.questions.length, 0);

    function nextScene() {
        if (sceneIndex + 1 < chapter.scenes.length) {
            setSceneIndex(sceneIndex + 1);
            setStep("story");
        } else {
            finish();
        }
    }

    function finish() {
        const stars = starsFor(score, total);
        const best = user?.progress?.[chapter.id];
        // Only keep the score if it beats the old one
        if (!best || score > best.score) {
            update({ progress: { [chapter.id]: { score, total, stars } } });
        }
        setStep("done");
    }

    function restart() {
        setSceneIndex(0);
        setRightAnswers(new Set());
        setWatched(new Set());
        setStep("intro");
    }

    return (
        <Scene>
            <div className="chapter">
                <header className="chapter__bar">
                    <button type="button" className="chapter__leave" onClick={() => navigate("/journey")}>✕ Leave</button>
                    <p className="chapter__name">{chapter.title}</p>
                    {step !== "intro" && step !== "done" && (
                        <p className="chapter__progress">Scene {sceneIndex + 1} of {chapter.scenes.length} · Score {score}</p>
                    )}
                </header>

                {step === "intro" && (
                    <div className="chapter-center">
                        <p className="chapter-card__tier">Grade {chapter.grade} · {chapter.tier} · {chapter.part}</p>
                        <h1 className="journey__title">{chapter.title}</h1>
                        <p className="chapter__summary">{chapter.summary}</p>
                        <p className="chapter__meta">{chapter.scenes.length} scenes · {total} questions</p>
                        <button type="button" className="gold-btn" onClick={() => setStep("story")}>Begin the chapter</button>
                    </div>
                )}

                {step === "story" && scenePlays[scene.id] && (
                    <ScenePlayer
                        key={scene.id}
                        scene={scene}
                        play={scenePlays[scene.id]}
                        skipIntro={watched.has(scene.id)}
                        onDone={() => {
                            setWatched((set) => new Set(set).add(scene.id));
                            if (scene.questions.length) setStep("quiz");
                            else nextScene();
                        }}
                    />
                )}

                {step === "story" && !scenePlays[scene.id] && (
                    <Story key={scene.id} scene={scene} onDone={() => (scene.questions.length ? setStep("quiz") : nextScene())} />
                )}

                {step === "quiz" && (
                    <Quiz
                        key={scene.id}
                        questions={scene.questions}
                        onCorrect={(questionId) => setRightAnswers((set) => new Set(set).add(questionId))}
                        onDone={nextScene}
                        onRewatch={() => setStep("story")}
                    />
                )}

                {step === "done" && (
                    <div className="chapter-center">
                        <h1 className="journey__title">CHAPTER COMPLETE!</h1>
                        <Stars count={starsFor(score, total)} />
                        <p className="chapter__score">{score} / {total}</p>
                        <p className="chapter__summary">
                            {score === total ? "A flawless reign, Dynast!" : "Well done, Dynast. Every chapter makes you wiser."}
                        </p>
                        <div className="chapter__actions">
                            <button type="button" className="ghost-btn" onClick={restart}>Play again</button>
                            <Link to="/journey" className="gold-btn">Back to your journey</Link>
                        </div>
                    </div>
                )}
            </div>
        </Scene>
    );
}

// The story part of a scene: the video (if it exists yet) with the dialogue underneath.
// Videos go in public/videos, named after the scene, e.g. public/videos/S-G7-01.mp4
function Story({ scene, onDone }) {
    const [line, setLine] = useState(0);
    const [hasVideo, setHasVideo] = useState(true);
    const current = scene.lines[line];
    const isLast = line === scene.lines.length - 1;

    return (
        <div className="story">
            <div className="story__screen">
                {hasVideo ? (
                    <video
                        className="story__video"
                        src={`/videos/${scene.id}.mp4`}
                        controls
                        autoPlay
                        onError={() => setHasVideo(false)}
                    />
                ) : (
                    <div className="story__placeholder">
                        <p className="story__placeholder-title">Animation coming soon</p>
                        <p className="story__placeholder-notes">{current?.notes}</p>
                    </div>
                )}
            </div>

            {current && (
                <div className="dialogue">
                    <p className="dialogue__speaker">{current.speaker}</p>
                    <p className="dialogue__text">{current.text}</p>
                    <div className="dialogue__nav">
                        <button type="button" className="ghost-btn" disabled={line === 0} onClick={() => setLine(line - 1)}>Back</button>
                        <span className="dialogue__count">{line + 1} / {scene.lines.length}</span>
                        {isLast ? (
                            <button type="button" className="gold-btn" onClick={onDone}>Answer the questions</button>
                        ) : (
                            <button type="button" className="gold-btn" onClick={() => setLine(line + 1)}>Next</button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

// The questions for one scene, one at a time
function Quiz({ questions, onCorrect, onDone, onRewatch }) {
    const [index, setIndex] = useState(0);
    const [picked, setPicked] = useState([]);
    const [checked, setChecked] = useState(false);
    const [wasRight, setWasRight] = useState(false);

    const question = questions[index];
    const pickMany = question.type === "pick_all";

    function pick(letter) {
        if (checked) return;
        if (pickMany) {
            setPicked(picked.includes(letter) ? picked.filter((l) => l !== letter) : [...picked, letter]);
        } else {
            setPicked([letter]);
        }
    }

    function check() {
        // Right only if they picked exactly the correct answers, no more, no less
        const right = picked.length === question.correct.length && picked.every((l) => question.correct.includes(l));
        setWasRight(right);
        setChecked(true);
        if (right) onCorrect(question.id);
    }

    function next() {
        if (index + 1 < questions.length) {
            setIndex(index + 1);
            setPicked([]);
            setChecked(false);
        } else {
            onDone();
        }
    }

    function optionClass(letter) {
        let name = "option";
        if (picked.includes(letter)) name += " option--picked";
        if (checked && question.correct.includes(letter)) name += " option--right";
        if (checked && picked.includes(letter) && !question.correct.includes(letter)) name += " option--wrong";
        return name;
    }

    return (
        <div className="quiz">
            <p className="quiz__label">ROYAL KNOWLEDGE CHALLENGE · Question {index + 1} of {questions.length}</p>
            <h2 className="quiz__question">{question.question}</h2>
            {pickMany && <p className="quiz__hint">Pick all that are correct</p>}

            <div className="quiz__options">
                {question.options.map((option) => (
                    <button key={option.letter} type="button" className={optionClass(option.letter)} onClick={() => pick(option.letter)}>
                        <span className="option__letter">{option.letter.toUpperCase()}</span>
                        {option.text}
                    </button>
                ))}
            </div>

            {checked && (
                <div className={wasRight ? "feedback feedback--right" : "feedback feedback--wrong"}>
                    <p className="feedback__title">{wasRight ? "VICTORY, DYNAST!" : "NOT QUITE, DYNAST!"}</p>
                    <p>{question.explanation}</p>
                </div>
            )}

            <div className="quiz__actions">
                <button type="button" className="ghost-btn" onClick={onRewatch}>Revisit the story</button>
                {checked ? (
                    <button type="button" className="gold-btn" onClick={next}>
                        {index + 1 < questions.length ? "Next question" : "Continue"}
                    </button>
                ) : (
                    <button type="button" className="gold-btn" disabled={picked.length === 0} onClick={check}>Check answer</button>
                )}
            </div>
        </div>
    );
}
