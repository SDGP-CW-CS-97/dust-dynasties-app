import Button from "../components/Button.jsx";

// Login screen. Only the layout for now, no real login yet.
function Login({ goTo }) {
    function handleSubmit(event) {
        event.preventDefault();
        goTo("grade");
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
            <button className="text-link" onClick={() => goTo("welcome")}>Back</button>
        </div>
    );
}

export default Login;
