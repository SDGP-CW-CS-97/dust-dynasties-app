// Simple stand-in icons. Replace with the real SVGs exported from Figma later.
const base = { width: "1em", height: "1em", viewBox: "0 0 24 24", "aria-hidden": true };
const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };

export const Crown = (p) => (
  <svg {...base} fill="currentColor" {...p}>
    <path d="M3 18h18v2H3zM3 7l4.5 4L12 4l4.5 7L21 7l-2 9H5z" />
  </svg>
);
export const Profile = (p) => (
  <svg {...base} fill="currentColor" {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" />
  </svg>
);
export const Sparkle = (p) => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
  </svg>
);
export const Diamond = (p) => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.6" {...p}>
    <path d="M12 2l10 10-10 10L2 12z" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </svg>
);
export const ArrowRight = (p) => (<svg {...base} {...line} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const ArrowLeft = (p) => (<svg {...base} {...line} {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>);
export const MapIcon = (p) => (<svg {...base} fill="currentColor" {...p}><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" /></svg>);
export const Trophy = (p) => (<svg {...base} {...line} {...p}><path d="M7 4h10v4a5 5 0 01-10 0zM5 5H3v2a3 3 0 003 3M19 5h2v2a3 3 0 01-3 3M12 13v4M8 20h8" /></svg>);
export const Gear = (p) => (<svg {...base} {...line} {...p}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></svg>);
export const Logout = (p) => (<svg {...base} {...line} {...p}><path d="M9 4H5v16h4M15 8l4 4-4 4M19 12H9" /></svg>);
export const Exit = (p) => (<svg {...base} {...line} {...p}><path d="M9 3H4v18h5M16 8l5 4-5 4M21 12H9" /></svg>);