import { useNavigate } from "react-router-dom";
import Button from "../components/Button.jsx";

// Register screen. Only the layout for now, nothing is saved yet.
function Register() {
    const navigate = useNavigate();

    function handleSubmit(event) {
        event.preventDefault();
        navigate("/grade");
    }

    return (
        <div className="page">
            <h2>Create your dynast</h2>
            <form className="form-card" onSubmit={handleSubmit}>
                <label>
                    Dynast name
                    <input type="text" name="dynastName" />
                </label>
                <label>
                    Email or phone
                    <input type="text" name="contact" />
                </label>
                <label>
                    Password
                    <input type="password" name="password" />
                </label>
                <Button type="submit">Create account</Button>
            </form>
            <button className="text-link" onClick={() => navigate("/")}>Back</button>
        </div>
    );
}

export default Register;
