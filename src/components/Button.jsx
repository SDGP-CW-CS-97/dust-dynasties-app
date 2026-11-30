import "./Button.css";

// Reusable gold button. variant can be "primary" or "secondary".
function Button({ children, onClick, variant = "primary", type = "button" }) {
    return (
        <button className={`button button-${variant}`} onClick={onClick} type={type}>
            {children}
        </button>
    );
}

export default Button;
