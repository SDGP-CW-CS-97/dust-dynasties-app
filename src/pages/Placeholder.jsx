import { Link } from "react-router-dom";
import "./Chapter.css";
import Scene from "../components/Scene.jsx";
import TopBar from "../components/TopBar.jsx";
import BackButton from "../components/BackButton.jsx";

// Stand-in for screens that haven't been built yet
export default function Placeholder({ name }) {
  return (
    <Scene>
      <TopBar />
      <div className="placeholder">
        <h1>{name}</h1>
        <p>This screen hasn't been built yet.</p>
        <Link to="/home">Back to home</Link>
      </div>
      <BackButton className="placeholder__back" />
    </Scene>
  );
}
