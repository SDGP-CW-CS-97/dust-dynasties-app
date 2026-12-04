import { Link, useNavigate } from "react-router-dom";
import { useAccount } from "../context/AccountContext.jsx";
import PageBackground from "../components/PageBackground.jsx";
import TopBar from "../components/TopBar.jsx";
import BackButton from "../components/BackButton.jsx";
import Crop from "../components/Crop.jsx";
import { Crown, Profile as ProfileIcon, Trophy, Gear, Logout, ArrowRight, Diamond } from "../components/Icons.jsx";
import "./Profile.css";

const BADGES = [
  { aspect: "91 / 130", crop: { height: "210.97%", width: "302.78%", left: "0%", top: "0%" } },
  { aspect: "91 / 130", crop: { height: "210.97%", width: "302.78%", left: "-101.33%", top: "0.05%" } },
  { aspect: "89 / 132", crop: { height: "210.97%", width: "312.98%", left: "-212.76%", top: "0.06%" } },
  { aspect: "100 / 129", crop: { height: "208.87%", width: "269.79%", left: "-34.58%", top: "-98.48%" } },
];

const SIDEBAR = [
  { label: "Profile", icon: ProfileIcon, to: "/profile" },
  { label: "Achievements", icon: Trophy, to: "/achievements" },
  { label: "Settings", icon: Gear, to: "/settings" },
  { label: "Log Out", icon: Logout, to: "/" },
];

// Figma: "Desktop - 8" (node 35:249)
export default function Profile() {
  // Real player data from the save system
  const { user, logout } = useAccount();
  const navigate = useNavigate();
  const finished = Object.values(user?.progress ?? {});
  const totalStars = finished.reduce((sum, p) => sum + p.stars, 0);
  const stats = {
    chapters: finished.length + 1,
    quests: finished.length,
    progress: `${totalStars}★`,
  };

  async function handleLogout(event) {
    event.preventDefault();
    await logout();
    navigate("/");
  }

  return (
    <PageBackground>
      <TopBar showProfile={false} />

      <div className="profile">
        <nav className="profile__side" aria-label="Profile menu">
          {SIDEBAR.map(({ label, icon: Icon, to }) => (
            <Link key={label} to={to} className="profile__side-item" onClick={label === "Log Out" ? handleLogout : undefined}>
              <span className="profile__side-circle"><Icon /></span>
              {label}
            </Link>
          ))}
        </nav>

        <div className="profile__main">
          <section className="panel-leather">
            <span className="ornament"><Crown /></span>
            <h2 className="panel-leather__title">About me</h2>
            <div className="panel-leather__box"><span className="panel-leather__dot" /></div>
          </section>

          <section className="panel-parchment">
            <h2 className="panel-parchment__title">My Achievements</h2>
            <div className="badges">
              {BADGES.map((b, i) => (
                <div key={i} className="badge-tile">
                  <Crop src="/assets/badges-sheet.png" aspect={b.aspect} crop={b.crop} />
                </div>
              ))}
              <ArrowRight className="badges__next" />
            </div>
            <span className="wax-seal"><Crown /></span>
          </section>
        </div>

        <div className="profile__right">
          <div className="avatar"><span className="avatar__edit" /></div>
          <div className="username"><span>{user?.name ?? "Username"}</span><span className="username__dot" /></div>
          <p className="kingdom-name"><Diamond /> {(user?.kingdom ?? "No kingdom yet").toUpperCase()} <Diamond /></p>

          <section className="stats">
            <h2 className="stats__title">My Stats</h2>
            <div className="stats__row">
              <div><b>{stats.chapters}</b>Chapters Unlocked</div>
              <div><b>{stats.quests}</b>Quests Completed</div>
              <div><b>{stats.progress}</b>Overall Progress</div>
            </div>
          </section>
        </div>

        <Link to="/rankings" className="pill-btn profile__rank">View Kingdom Rankings</Link>
        <Link to="/status" className="pill-btn profile__status">My Royal Status</Link>
      </div>

      <div className="profile__back"><BackButton /></div>
    </PageBackground>
  );
}
