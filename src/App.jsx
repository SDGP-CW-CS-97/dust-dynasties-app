import { useState } from "react";
import TitleBar from "./components/TitleBar.jsx";
import SettingsMenu from "./components/SettingsMenu.jsx";
import Welcome from "./pages/Welcome.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import GradeSelect from "./pages/GradeSelect.jsx";

// App decides which page is on screen.
// page holds the name of the current page, setPage changes it.
function App() {
    const [page, setPage] = useState("welcome");

    let currentPage = <Welcome goTo={setPage} />;
    if (page === "login") currentPage = <Login goTo={setPage} />;
    if (page === "register") currentPage = <Register goTo={setPage} />;
    if (page === "grade") currentPage = <GradeSelect goTo={setPage} />;

    // The title bar and settings gear stay on every page
    return (
        <>
            <TitleBar />
            <main className="app-content">{currentPage}</main>
            <SettingsMenu />
        </>
    );
}

export default App;
