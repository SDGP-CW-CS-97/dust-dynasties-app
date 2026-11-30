import { useState } from "react";
import Welcome from "./pages/Welcome.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import GradeSelect from "./pages/GradeSelect.jsx";

// App decides which page is on screen.
// page holds the name of the current page, setPage changes it.
function App() {
    const [page, setPage] = useState("welcome");

    if (page === "login") return <Login goTo={setPage} />;
    if (page === "register") return <Register goTo={setPage} />;
    if (page === "grade") return <GradeSelect goTo={setPage} />;

    return <Welcome goTo={setPage} />;
}

export default App;
