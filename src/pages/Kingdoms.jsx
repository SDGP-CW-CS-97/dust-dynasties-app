import { Link } from "react-router-dom";
import PageBackground from "../components/PageBackground.jsx";
import TopBar from "../components/TopBar.jsx";
import BackButton from "../components/BackButton.jsx";
import Crop from "../components/Crop.jsx";
import { KINGDOMS } from "../data/kingdoms.js";
import "./Kingdoms.css";

// Figma: "Desktop - 9" (node 35:258)
export default function Kingdoms() {
  return (
    <PageBackground>
      <TopBar />
      <div className="kingdoms__content">
        <h1 className="kingdoms__title">Your destiny awaits, Dynast!</h1>
        <p className="kingdoms__sub">Which kingdom will you call home?</p>

        <div className="kingdoms__cards">
          {KINGDOMS.map((k) => (
            <Link key={k.slug} to={`/kingdoms/${k.slug}`} className="kingdom-card" aria-label={`${k.name}, ${k.title}`}>
              <Crop
                src="/assets/kingdoms-sheet.png"
                aspect="331 / 553"
                crop={{ height: "100%", width: "298.69%", left: k.card.left, top: k.card.top }}
              />
            </Link>
          ))}
        </div>

        <p className="kingdoms__prompt">CHOOSE YOUR KINGDOM TO BEGIN!</p>
      </div>
      <div className="kingdoms__back"><BackButton /></div>
    </PageBackground>
  );
}
