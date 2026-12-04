import "./Scene.css";

// Full-page background used by most screens (blurred castle artwork)
export default function Scene({ bg = "/assets/bg-welcome.png", opacity = 1, children }) {
  return (
    <main className="scene">
      <div className="scene__bg" style={{ backgroundImage: `url(${bg})`, opacity }} />
      <div className="scene__blur" />
      <div className="scene__body">{children}</div>
    </main>
  );
}
