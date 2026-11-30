import Button from "../components/Button.jsx";

// First screen. Placeholder until Imako builds the real one.
function Welcome({ goTo }) {
    return (
        <div className="page">
            <h1>Dust &amp; Dynasties</h1>
            <p>Every era has a story.</p>
            <div style={{ display: "flex", gap: "14px" }}>
                <Button onClick={() => goTo("register")}>Join the adventure</Button>
                <Button variant="secondary" onClick={() => goTo("login")}>I have an account</Button>
            </div>
        </div>
    );
}

export default Welcome;
