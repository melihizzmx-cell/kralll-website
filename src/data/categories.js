// Keşif sahnesi, dizin ve paneller kategori renklerini buradan alır.
//
// x / y     : ekrana göre yüzde konumu (0-100)
// rotation  : derece cinsinden hafif eğim
// size      : "small" | "medium" | "large"
// tagline   : hover'da beliren tek satırlık açıklama

export const categoryColors = {
  "selected-works": "#AD82EF",
  "ai-lab": "#56C7CB",
  motion: "#E57AA6",
  "image-direction": "#EBA15F",
  playground: "#B9CC68",
  about: "#CDBFAF",
}

export const categories = [
  {
    id: "selected-works",
    title: "Selected Works",
    tagline: "Ideas made public.",
    image: "/previews/rail-ultrand.webp",
    imagePosition: "52% 50%",
    accentColor: categoryColors["selected-works"],
    x: 42,
    y: 41,
    rotation: -5,
    size: "large",
  },
  {
    id: "ai-lab",
    title: "AI Lab",
    tagline: "Experiments with machines.",
    image: "/monolit/DVBFVTOjY9i.webp",
    imagePosition: "38% 50%",
    accentColor: categoryColors["ai-lab"],
    x: 72,
    y: 60,
    rotation: 4,
    size: "medium",
  },
  {
    id: "playground",
    title: "Playground",
    tagline: "No brief. No rules.",
    image: "/media/surprise-me-baby-melih-poster.webp",
    imagePosition: "50% 42%",
    accentColor: categoryColors.playground,
    x: 24,
    y: 80,
    rotation: -4,
    size: "small",
  },
]
