// Each kingdom card is one third of /assets/kingdoms-sheet.png (left offsets from Figma).
// Only Eldoria has its intro screen built so far.
export const KINGDOMS = [
  {
    slug: "eldoria",
    name: "Eldoria",
    title: "The Golden Kingdom",
    card: { left: "-0.1%", top: "0" },
    image: "/assets/eldoria.png",
    intro: "Beyond the ancient mountains lies Eldoria, a kingdom filled with forgotten secrets, legendary rulers and mysterious stories. Your adventure awaits, Dynast!",
  },
  { slug: "drakemoor", name: "Drakemoor", title: "The Dragon Kingdom", card: { left: "-99.13%", top: "0.17%" } },
  { slug: "sylvaris", name: "Sylvaris", title: "The Enchanted Kingdom", card: { left: "-198.81%", top: "0.15%" } },
];
