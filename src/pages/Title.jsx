import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useAccount } from "../context/AccountContext.jsx";
import "./Title.css";

const LANGUAGES = [
  { code: "en", label: "English", className: "" },
  { code: "si", label: "සිංහල", className: "lang-pill--si" },
  { code: "ta", label: "தமிழ்", className: "lang-pill--ta" },
];

// Figma: "Desktop - 1" (node 2:3)
export default function Title() {
  const { lang, setLang } = useLanguage();
  const { user, logout } = useAccount();

  return (
    <main className="title">
      <div className="title__bg" />
      <div className="title__blur" />

      {/* Cropped from the knight sticker sheet, same crop as Figma */}
      <div className="title__knight" aria-hidden="true">
        <img src="/assets/knight-sheet.png" alt="" />
      </div>

      <div className="title__content">
        <div className="lang">
          <p className="lang__prompt">
            <span>Choose Your Language</span>
            <span className="lang__sep">|</span>
            <span className="lang__si">ඔබේ භාෂාව තෝරන්න</span>
            <span className="lang__sep">|</span>
            <span className="lang__ta">மொழி தேர்வு</span>
          </p>
          <div className="lang__pills">
            {LANGUAGES.map(({ code, label, className }) => (
              <button
                key={code}
                type="button"
                className={`lang-pill ${className} ${lang === code ? "is-active" : ""}`}
                aria-pressed={lang === code}
                onClick={() => setLang(code)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <p className="title__tagline">EVERY ERA HAS A STORY.</p>
        <h1 className="title__logo">DUST &amp; DYNASTIES</h1>

        <p className="title__call">THE PAST IS CALLING</p>
        {user ? (
          <>
            {/* Still logged in from last time */}
            <Link to="/home" className="cta cta--main">Continue as {user.name}</Link>
            <p className="title__already">Not you?</p>
            <button type="button" className="cta cta--small" onClick={logout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/signup" className="cta cta--main">Join the Dynasty</Link>
            <p className="title__already">Already a Dynast?</p>
            <Link to="/login" className="cta cta--small">Return to Your Realm</Link>
          </>
        )}
      </div>
    </main>
  );
}
