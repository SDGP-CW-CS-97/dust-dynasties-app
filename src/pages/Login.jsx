import { useNavigate } from "react-router-dom";
import Button from "../components/Button.jsx";

// Login screen. Only the layout for now, no real login yet.
function Login() {
    const navigate = useNavigate();

    function handleSubmit(event) {
        event.preventDefault();
        navigate("/grade");
    }

    return (
        <div className="page">
            <h2>Welcome back</h2>
            <form className="form-card" onSubmit={handleSubmit}>
                <label>
                    Dynast name
                    <input type="text" name="dynastName" />
                </label>
                <label>
                    Password
                    <input type="password" name="password" />
                </label>
                <Button type="submit">Log in</Button>
            </form>
            <button className="text-link" onClick={() => navigate("/")}>Back</button>
        </div>
    );
}

export default Login;
