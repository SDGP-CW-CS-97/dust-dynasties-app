import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App.jsx";
import "./styles/fonts.css";
import "./index.css";

// HashRouter lets the pages use links like "/login" and "/home".
// It keeps the page name after a # in the address, which works in the installed game too.
createRoot(document.getElementById("root")).render(
    <HashRouter>
        <App />
    </HashRouter>
);
