import { Routes, Route, Navigate } from "react-router-dom";
import TitleBar from "./components/TitleBar.jsx";
import SettingsMenu from "./components/SettingsMenu.jsx";
import InfoMenu from "./components/InfoMenu.jsx";
import UpdatePopup from "./components/UpdatePopup.jsx";
import { useAccount } from "./context/AccountContext.jsx";
import Title from "./pages/Title.jsx";
import SignUp from "./pages/SignUp.jsx";
import Verify from "./pages/Verify.jsx";
import Login from "./pages/Login.jsx";
import Welcome from "./pages/Welcome.jsx";
import Home from "./pages/Home.jsx";
import Profile from "./pages/Profile.jsx";
import Kingdoms from "./pages/Kingdoms.jsx";
import KingdomIntro from "./pages/KingdomIntro.jsx";
import Journey from "./pages/Journey.jsx";
import Chapter from "./pages/Chapter.jsx";
import Placeholder from "./pages/Placeholder.jsx";

// Screens that need someone logged in. Anyone else gets sent to the login screen.
function LoggedIn({ children }) {
    const { user, loading } = useAccount();
    if (loading) return null;
    return user ? children : <Navigate to="/login" replace />;
}

// Every screen in the game and the address that opens it.
// To add a screen: put the page in src/pages, import it above, then add a Route below.
function App() {
    return (
        <>
            {/* The title bar, settings gear and update popup are on every screen */}
            <TitleBar />
            <main className="app-content">
                <Routes>
                    {/* Imako's screens from the Figma */}
                    <Route path="/" element={<Title />} />
                    <Route path="/signup" element={<SignUp />} />
                    <Route path="/verify" element={<Verify />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/welcome" element={<LoggedIn><Welcome /></LoggedIn>} />
                    <Route path="/home" element={<LoggedIn><Home /></LoggedIn>} />
                    <Route path="/profile" element={<LoggedIn><Profile /></LoggedIn>} />
                    <Route path="/kingdoms" element={<LoggedIn><Kingdoms /></LoggedIn>} />
                    <Route path="/kingdoms/:slug" element={<LoggedIn><KingdomIntro /></LoggedIn>} />

                    {/* Chapters, built from Dinuthara's content sheets */}
                    <Route path="/journey" element={<LoggedIn><Journey /></LoggedIn>} />
                    <Route path="/chapter/:id" element={<LoggedIn><Chapter /></LoggedIn>} />

                    {/* Not built yet */}
                    <Route path="/achievements" element={<Placeholder name="Achievements" />} />
                    <Route path="/rankings" element={<Placeholder name="Kingdom Rankings" />} />
                    <Route path="/status" element={<Placeholder name="Royal Status" />} />
                    <Route path="/settings" element={<Placeholder name="Settings" />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>
            <InfoMenu />
            <SettingsMenu />
            <UpdatePopup />
        </>
    );
}

export default App;
