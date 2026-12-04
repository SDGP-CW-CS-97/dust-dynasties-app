import "./Crop.css";

// Shows one piece of a big "sticker sheet" image, the same way Figma crops it.
// src: image path, aspect: "w / h" of the frame, crop: height/width/left/top copied from Figma
export default function Crop({ src, aspect, crop, className = "", style }) {
  return (
    <div className={`crop ${className}`} style={{ aspectRatio: aspect, ...style }} aria-hidden="true">
      <img src={src} alt="" style={crop} />
    </div>
  );
}
