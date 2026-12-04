import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Verify.css";

// Figma: "Desktop - 3" (node 13:94)
export default function Verify() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    // TODO: check the code with the backend
    navigate("/welcome");
  }

  return (
    <main className="verify">
      <div className="verify__bg" />
      <div className="verify__blur" />

      <div className="verify__content">
        <p className="verify__kicker">DYNASTY ACCESS PROTOCOL</p>
        <h1 className="verify__title">Prove Your Legacy</h1>
        <p className="verify__lead">One final seal stands between you and the realms of history.</p>

        <form className="verify__panel" onSubmit={handleSubmit}>
          <p className="verify__panel-title">UNLOCK YOUR SEAL</p>
          <input
            className="verify__input"
            placeholder="Enter your verification code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            inputMode="numeric"
            required
          />
          <p className="verify__hint">Enter the code sent to your email or phone.</p>
          <button type="submit" className="verify__btn">Verify &amp; Enter the Realm →</button>
        </form>

        <button type="button" className="verify__resend">Summon Another Code?</button>

        <p className="verify__wrong">Wrong Gateway?</p>
        <Link to="/signup" className="verify__change">Change email or phone</Link>
      </div>
    </main>
  );
}
