import { Link } from "react-router-dom";
import PageBackground from "../components/PageBackground.jsx";
import TopBar from "../components/TopBar.jsx";
import Crop from "../components/Crop.jsx";
import { ArrowRight, MapIcon } from "../components/Icons.jsx";
import { useAccount } from "../context/AccountContext.jsx";
import "./Home.css";

// Figma: "Desktop - 7" (node 30:222)
export default function Home() {
  const { user } = useAccount();
  // Pick up where they left off: grade first, then kingdom, then the chapters
  const next = !user?.grade ? "/welcome" : !user?.kingdom ? "/kingdoms" : "/journey";

  return (
    <PageBackground>
      <TopBar />
      <Crop
        className="home__knight"
        src="/assets/knight-sheet.png"
        aspect="389 / 587"
        crop={{ height: "270.63%", width: "613.89%", left: "-352.11%", top: "0.7%" }}
      />
      <div className="home__content">
        <p className="home__lead">The realms have been waiting for you. Your next adventure awaits.</p>
        <h1 className="home__title">WELCOME BACK, {(user?.name ?? "Dynast").toUpperCase()}!</h1>
        <Link to={next} className="home__cta">
          CONTINUE YOUR JOURNEY <ArrowRight />
        </Link>
        <MapIcon className="home__map" />
        <p className="home__tag">Your kingdom. Your chapters. Your story.</p>
      </div>
    </PageBackground>
  );
}
