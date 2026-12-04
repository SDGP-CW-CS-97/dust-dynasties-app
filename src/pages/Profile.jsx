import { useEffect, useRef, useState } from "react";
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
  const { user, logout, update } = useAccount();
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
            <AboutMe text={user?.about ?? ""} onSave={(about) => update({ about })} />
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
          <Avatar picture={user?.avatar} onSave={(avatar) => update({ avatar })} />
          <NameEditor name={user?.name ?? ""} onSave={(name) => update({ name })} />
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

// ----- About me: click to write, saves when you click away -----
function AboutMe({ text, onSave }) {
  const [value, setValue] = useState(text);
  const [saved, setSaved] = useState(false);
  const box = useRef(null);

  useEffect(() => setValue(text), [text]);

  async function save() {
    if (value === text) return;
    await onSave(value.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <div className="panel-leather__box about">
      <textarea
        ref={box}
        className="about__text"
        value={value}
        maxLength={200}
        placeholder="Tell other dynasts about yourself..."
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        aria-label="About me"
      />
      <button type="button" className="panel-leather__dot about__edit" onClick={() => box.current?.focus()} title="Edit about me" aria-label="Edit about me">
        <PencilIcon />
      </button>
      <span className="about__count">{saved ? "Saved ✓" : `${value.length} / 200`}</span>
    </div>
  );
}

// ----- Profile picture: pick an image, it's cut into a small square and saved -----
function Avatar({ picture, onSave }) {
  const input = useRef(null);
  const [error, setError] = useState("");

  function pick(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Pick an image file (PNG or JPG).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = async () => {
        // Crop the middle square and shrink it to 256x256 so the save file stays small
        const size = Math.min(img.width, img.height);
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 256;
        canvas.getContext("2d").drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, 0, 0, 256, 256);
        const problem = await onSave(canvas.toDataURL("image/webp", 0.85));
        setError(problem || "");
      };
      img.onerror = () => setError("That image couldn't be opened. Try another one.");
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="avatar-wrap">
      <button type="button" className="avatar" onClick={() => input.current?.click()} title="Change profile picture" aria-label="Change profile picture">
        {picture ? <img className="avatar__img" src={picture} alt="" /> : <span className="avatar__hint">Add a picture</span>}
      </button>
      <button type="button" className="avatar__edit" onClick={() => input.current?.click()} title="Change profile picture" aria-label="Change profile picture">
        <CameraIcon />
      </button>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={pick} />
      {error && <p className="profile__error">{error}</p>}
    </div>
  );
}

// ----- Dynast name: click the pencil, type, Enter to save, Esc to cancel -----
function NameEditor({ name, onSave }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [error, setError] = useState("");

  useEffect(() => setValue(name), [name]);

  async function save() {
    if (value.trim() === name) {
      setEditing(false);
      setError("");
      return;
    }
    const problem = await onSave(value);
    if (problem) {
      setError(problem);
    } else {
      setEditing(false);
      setError("");
    }
  }

  function cancel() {
    setValue(name);
    setEditing(false);
    setError("");
  }

  return (
    <>
      <div className={`username ${editing ? "is-editing" : ""}`}>
        {editing ? (
          <input
            className="username__input"
            value={value}
            maxLength={20}
            autoFocus
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") save();
              if (e.key === "Escape") {
                e.stopPropagation();
                cancel();
              }
            }}
            aria-label="Dynast name"
          />
        ) : (
          <span className="username__name">{name || "Username"}</span>
        )}
        <button
          type="button"
          className="username__dot"
          onClick={editing ? save : () => setEditing(true)}
          title={editing ? "Save name" : "Change name"}
          aria-label={editing ? "Save name" : "Change name"}
        >
          {editing ? <CheckIcon /> : <PencilIcon />}
        </button>
      </div>
      {error && <p className="profile__error">{error}</p>}
    </>
  );
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" width="55%" height="55%" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" />
      <path d="M13.5 6.5l4 4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="55%" height="55%" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" width="50%" height="50%" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}
