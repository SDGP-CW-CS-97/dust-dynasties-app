import crown from "../assets/crown.png";
import "./TitleBar.css";

// Our own title bar. The normal Windows one is hidden in main.js.
// Drag this bar to move the window, double-click it to maximise.
// The minimise, maximise and close buttons on the right are drawn by Windows on top of it.
function TitleBar() {
    return (
        <header className="title-bar">
            <img src={crown} alt="" />
            <span>Dust &amp; Dynasties</span>
        </header>
    );
}

export default TitleBar;
