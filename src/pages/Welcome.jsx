import { useNavigate } from "react-router-dom";
import { useAccount } from "../context/AccountContext.jsx";
import { chaptersForGrade } from "../data/content.js";
import { Crown } from "../components/Icons.jsx";
import TopBar from "../components/TopBar.jsx";
import PageBackground from "../components/PageBackground.jsx";
import "./Welcome.css";

const GRADES = [
  { n: 7, roman: "VII" },
  { n: 8, roman: "VIII" },
  { n: 9, roman: "IX" },
];

// "Lifestyle of Our Ancestors" for grade 7, "Coming soon" if the grade has no chapters yet
function firstChapterName(grade) {
  const chapters = chaptersForGrade(grade);
  return chapters.length ? chapters[0].title : "Coming soon";
}

// Figma: "Desktop - 5" (node 19:137)
export default function Welcome() {
  const { user, update } = useAccount();
  const navigate = useNavigate();

  async function chooseGrade(grade) {
    await update({ grade });
    navigate("/kingdoms");
  }

  return (
    <PageBackground>
      <TopBar />
      <div className="welcome__content">
        <h1 className="welcome__title">WELCOME, {user?.name ?? "New Dynast"}!</h1>
        <p className="welcome__sub">A NEW WORLD AWAITS</p>
        <p className="welcome__sub">Where Does Your Story Begin?</p>
        <p className="welcome__intro">
          Choose your grade and step into a world of forgotten kingdoms, legendary figures, and secrets waiting to be uncovered.
        </p>

        <div className="welcome__cards">
          {GRADES.map((g) => (
            <button key={g.n} type="button" className="grade-card" onClick={() => chooseGrade(g.n)}>
              <Crown className="grade-card__icon" />
              <p className="grade-card__label">GRADE {g.roman}</p>
              <p className="grade-card__num">{g.n}</p>
              <p className="grade-card__chapter">{firstChapterName(g.n)}</p>
            </button>
          ))}
        </div>
      </div>
    </PageBackground>
  );
}
