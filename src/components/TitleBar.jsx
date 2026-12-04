import { useEffect, useState } from "react";
import crown from "../assets/crown.png";
import "./TitleBar.css";

// Our own title bar. The normal Windows one is hidden in main.js.
// Drag this bar to move the window, double-click it to maximise.
// The minimise, maximise and close buttons on the right are drawn by Windows on top of it.
// In fullscreen (F11) the bar hides and the game uses the whole screen.
function TitleBar() {
    const fullscreen = useFullscreen();
    if (fullscreen) return null;

    return (
        <header className="title-bar">
            <img src={crown} alt="" />
            <span>Dust &amp; Dynasties</span>
        </header>
    );
}

// True while the game is fullscreen. Also tells the CSS, so pages move up into the title bar's space.
export function useFullscreen() {
    const [fullscreen, setFullscreen] = useState(false);

    useEffect(() => {
        const bridge = window.game?.fullscreen;
        if (!bridge) return;
        bridge.get().then(setFullscreen);
        return bridge.onChange(setFullscreen);
    }, []);

    useEffect(() => {
        document.documentElement.classList.toggle("is-fullscreen", fullscreen);
    }, [fullscreen]);

    return fullscreen;
}

export default TitleBar;
