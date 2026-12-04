import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Knight from "../components/Knight.jsx";
import { Sparkle } from "../components/Icons.jsx";
import { useAccount } from "../context/AccountContext.jsx";
import "./Auth.css";

// Figma: "Desktop - 2" (node 7:46)
export default function SignUp() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", id: "", password: "" });
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const { register } = useAccount();
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const problem = await register(form);
    if (problem) {
      setError(problem);
      return;
    }
    // The Verify screen needs real emails or SMS, so it's skipped until the backend exists
    navigate("/welcome");
  }

  return (
    <main className="auth">
      <div className="auth__bg" />
      <div className="auth__blur" />

      <div className="auth__grid">
        <div className="auth__left">
          <h1 className="auth__headline auth__headline--xl">A NEW LEGEND AWAITS.</h1>
          <Knight
            className="auth__knight"
            aspect="377 / 775"
            crop={{ height: "199.05%", width: "613.89%", left: "-334.38%", top: "-99.05%" }}
          />
        </div>

        <form className="auth__panel" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="name">Enter your chosen dynast name</label>
            <input id="name" placeholder="What shall history call you?" value={form.name} onChange={set("name")} required />
          </div>
          <div className="field">
            <label htmlFor="id">Your Gateway ID</label>
            <input id="id" placeholder="Email or phone number" value={form.id} onChange={set("id")} required />
          </div>
          <div className="field">
            <label htmlFor="password">Forge Your Realm Key</label>
            <input id="password" type="password" placeholder="Create a password" value={form.password} onChange={set("password")} required />
          </div>
          {error && <p className="auth__error">{error}</p>}
          <button type="submit" className="glass-btn">
            Seal My Legacy <Sparkle />
          </button>
          <p className="auth__switch">
            Already a Dynast? <Link to="/login">Return to Your Realm</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
