// Keşif sahnesi, dizin ve paneller kategori renklerini buradan alır.
//
// x / y     : ekrana göre yüzde konumu (0-100)
// rotation  : derece cinsinden hafif eğim
// size      : "small" | "medium" | "large"
// tagline   : hover'da beliren tek satırlık açıklama

export const categories = [
  {
    id: "selected-works",
    title: "Selected Works",
    tagline: "Ideas made public.",
    accentColor: "#AD82EF",
    x: 30,
    y: 22,
    rotation: -5,
    size: "large",
  },
  {
    id: "ai-lab",
    title: "AI Lab",
    tagline: "Experiments with machines.",
    accentColor: "#56C7CB",
    x: 75,
    y: 16,
    rotation: 4,
    size: "small",
  },
  {
    id: "motion",
    title: "Motion",
    tagline: "Thinking in time.",
    accentColor: "#E57AA6",
    x: 64,
    y: 45,
    rotation: -6,
    size: "medium",
  },
  {
    id: "image-direction",
    title: "Image Direction",
    tagline: "Images with intent.",
    accentColor: "#EBA15F",
    x: 17,
    y: 55,
    rotation: 5,
    size: "medium",
  },
  {
    id: "playground",
    title: "Playground",
    tagline: "No brief. No rules.",
    accentColor: "#B9CC68",
    x: 55,
    y: 72,
    rotation: -4,
    size: "medium",
  },
  {
    id: "about",
    title: "About",
    tagline: "The story behind the work.",
    accentColor: "#CDBFAF",
    x: 13,
    y: 82,
    rotation: 6,
    size: "small",
  },
]

export const categoryColors = Object.fromEntries(categories.map(({ id, accentColor }) => [id, accentColor]))
