import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Knight from "../components/Knight.jsx";
import { Crown, Diamond } from "../components/Icons.jsx";
import { useAccount } from "../context/AccountContext.jsx";
import "./Auth.css";

// Figma: "Desktop - 4" (node 15:115)
export default function Login() {
  const navigate = useNavigate();
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useAccount();
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const problem = await login({ id, password });
    if (problem) {
      setError(problem);
      return;
    }
    navigate("/home");
  }

  return (
    <main className="auth" style={{ "--bg-opacity": 0.9 }}>
      <div className="auth__bg" />
      <div className="auth__blur" />
      <Link to="/" className="auth__brand">DUST &amp; DYNASTIES</Link>

      <div className="auth__grid">
        <div className="auth__left">
          <h1 className="auth__headline auth__headline--lg">YOUR LEGEND CONTINUES</h1>
          <p className="auth__lead">The realms have missed you, Dynast.</p>
          <Knight
            className="auth__knight"
            aspect="452 / 765"
            crop={{ height: "201.65%", width: "512.02%", left: "-2.82%", top: "-0.06%" }}
          />
        </div>

        <form className="auth__panel auth__panel--center" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="id">Your Gateway ID</label>
            <input id="id" placeholder="Email or phone number" value={id} onChange={(e) => setId(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="password">Your Secret Key</label>
            <input id="password" type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <p className="auth__error">{error}</p>}
          <button type="submit" className="glass-btn">
            Re-enter the realm <Diamond />
          </button>
          <p className="auth__switch">
            New to these lands? <Link to="/signup">Join the Dynasty</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
