import { Link } from "react-router-dom";
import Scene from "../components/Scene.jsx";
import TopBar from "../components/TopBar.jsx";
import BackButton from "../components/BackButton.jsx";
import { useAccount } from "../context/AccountContext.jsx";
import { chaptersForGrade } from "../data/content.js";
import "./Chapter.css";

// List of chapters for the player's grade (from Dinuthara's content sheets)
export default function Journey() {
    const { user } = useAccount();
    const grade = user?.grade ?? 7;
    const chapters = chaptersForGrade(grade);

    return (
        <Scene>
            <TopBar />
            <div className="journey">
                <h1 className="journey__title">YOUR JOURNEY</h1>
                <p className="journey__sub">
                    Grade {grade}
                    {user?.kingdom && <> · Kingdom of {user.kingdom}</>}
                </p>

                {chapters.length === 0 ? (
                    <div className="chapter-card chapter-card--empty">
                        <p>New chapters for Grade {grade} are coming soon.</p>
                        <Link to="/welcome" className="gold-btn">Choose another grade</Link>
                    </div>
                ) : (
                    <div className="journey__list">
                        {chapters.map((chapter, index) => {
                            const best = user?.progress?.[chapter.id];
                            return (
                                <Link key={chapter.id} to={`/chapter/${chapter.id}`} className="chapter-card">
                                    <p className="chapter-card__tier">{chapter.tier} · {chapter.part}</p>
                                    <h2 className="chapter-card__title">Chapter {index + 1}: {chapter.title}</h2>
                                    <p className="chapter-card__summary">{chapter.summary}</p>
                                    <p className="chapter-card__status">
                                        {best
                                            ? <>Best score {best.score} / {best.total} <Stars count={best.stars} /></>
                                            : `${chapter.scenes.length} scenes · Not started`}
                                    </p>
                                    <span className="gold-btn">{best ? "Play again" : "Begin"}</span>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
            <BackButton className="journey__back" />
        </Scene>
    );
}

// Three stars, the earned ones filled in
export function Stars({ count }) {
    return (
        <span className="stars" aria-label={`${count} out of 3 stars`}>
            {[1, 2, 3].map((n) => (
                <span key={n} className={n <= count ? "star star--on" : "star"}>★</span>
            ))}
        </span>
    );
}
