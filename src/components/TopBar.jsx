import { Link } from "react-router-dom";
import { Crown, Profile } from "./Icons.jsx";
import { useAccount } from "../context/AccountContext.jsx";
import "./TopBar.css";

// Brand on the left, profile button on the right. `showProfile={false}` hides the button.
export default function TopBar({ showProfile = true }) {
  const { user } = useAccount();
  return (
    <header className="topbar">
      <Link to="/home" className="topbar__brand"><Crown /> DUST &amp; DYNASTIES</Link>
      {showProfile && (
        <Link to="/profile" className="topbar__profile" aria-label="Your profile">
          {user?.avatar ? <img className="topbar__avatar" src={user.avatar} alt="" /> : <Profile />}
        </Link>
      )}
    </header>
  );
}
