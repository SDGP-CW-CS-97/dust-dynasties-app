import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "./Icons.jsx";
import "./BackButton.css";

// Goes to the previous screen. Pass `to` to go to a fixed route instead.
export default function BackButton({ to, className = "" }) {
  const navigate = useNavigate();
  return (
    <button type="button" className={`back-btn ${className}`} onClick={() => (to ? navigate(to) : navigate(-1))}>
      <ArrowLeft /> BACK
    </button>
  );
}
