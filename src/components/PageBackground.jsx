import "./PageBackground.css";

// Full-page castle backdrop with the light blur layer used on every Figma screen.
export default function PageBackground({ image = "/assets/bg-welcome.png", children }) {
  return (
    <main className="pagebg">
      <div className="pagebg__img" style={{ backgroundImage: `url(${image})` }} />
      <div className="pagebg__blur" />
      <div className="pagebg__content">{children}</div>
    </main>
  );
}
