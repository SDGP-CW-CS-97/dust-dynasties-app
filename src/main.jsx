import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App.jsx";
import { AccountProvider } from "./context/AccountContext.jsx";
import { LanguageProvider } from "./context/LanguageContext.jsx";
import "./styles/fonts.css";
import "./styles/figma-theme.css";
import "./index.css";
import { startSound } from "./audio/sound.js";

// Menu music and button click sounds
startSound();

// HashRouter lets the pages use links like "/login" and "/home".
// It keeps the page name after a # in the address, which works in the installed game too.
createRoot(document.getElementById("root")).render(
    <HashRouter>
        <AccountProvider>
            <LanguageProvider>
                <App />
            </LanguageProvider>
        </AccountProvider>
    </HashRouter>
);
