import "./Knight.css";

// aspect: "width / height" of the frame; crop: the img offsets copied from Figma
export default function Knight({ aspect, crop, className = "" }) {
  return (
    <div className={`knight ${className}`} style={{ aspectRatio: aspect }} aria-hidden="true">
      <img src="/assets/knight-sheet.png" alt="" style={crop} />
    </div>
  );
}
