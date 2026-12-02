import { Routes, Route } from "react-router-dom";
import TitleBar from "./components/TitleBar.jsx";
import SettingsMenu from "./components/SettingsMenu.jsx";
import UpdatePopup from "./components/UpdatePopup.jsx";
import Welcome from "./pages/Welcome.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import GradeSelect from "./pages/GradeSelect.jsx";

// Every screen in the game and the address that opens it.
// To add a screen: put the page in src/pages, import it above, then add a Route below.
// Move between screens with <Link to="/login"> or navigate("/login").
function App() {
    return (
        <>
            {/* The title bar, settings gear and update popup are on every screen */}
            <TitleBar />
            <main className="app-content">
                <Routes>
                    <Route path="/" element={<Welcome />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/grade" element={<GradeSelect />} />

                    {/* Any address that doesn't exist goes back to the first screen */}
                    <Route path="*" element={<Welcome />} />
                </Routes>
            </main>
            <SettingsMenu />
            <UpdatePopup />
        </>
    );
}

export default App;
