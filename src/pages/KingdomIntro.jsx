import { useNavigate, useParams } from "react-router-dom";
import { useAccount } from "../context/AccountContext.jsx";
import PageBackground from "../components/PageBackground.jsx";
import TopBar from "../components/TopBar.jsx";
import BackButton from "../components/BackButton.jsx";
import Placeholder from "./Placeholder.jsx";
import { KINGDOMS } from "../data/kingdoms.js";
import "./KingdomIntro.css";

// Figma: "Desktop - 10" (node 258:62) is the Eldoria version.
export default function KingdomIntro() {
  const { slug } = useParams();
  const kingdom = KINGDOMS.find((k) => k.slug === slug);
  const { update } = useAccount();
  const navigate = useNavigate();

  async function startJourney() {
    await update({ kingdom: kingdom.name });
    navigate("/journey");
  }

  // Drakemoor and Sylvaris screens are not built yet
  if (!kingdom || !kingdom.image) return <Placeholder name={kingdom ? kingdom.name : "Kingdom"} />;

  return (
    <PageBackground>
      <TopBar />
      <div className="intro">
        <div className="intro__hero" style={{ backgroundImage: `url(${kingdom.image})` }}>
          <BackButton className="intro__back" to="/kingdoms" />
          <button type="button" className="intro__start" onClick={startJourney}>START JOURNEY</button>
          <div className="intro__welcome">
            <span>WELCOME TO</span>
            <span>{kingdom.name.toUpperCase()}</span>
            <span>{kingdom.title}</span>
          </div>
        </div>

        <h2 className="intro__heading">Your journey begins...</h2>
        <p className="intro__text">{kingdom.intro}</p>
      </div>
    </PageBackground>
  );
}
