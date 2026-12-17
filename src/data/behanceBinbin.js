const media = "/behance/binbin-summer"

export const binbinProject = {
  id: "binbin-summer",
  brandId: "binbin",
  title: "BinBin",
  campaignTitle: "Sürdükçe Sınırları Aşıyorsun!",
  subtitle: "Yaz kampanyası",
  brand: "BinBin",
  year: "2025",
  role: "Yaratıcı ekip",
  accentColor: "#16BDBC",
  gallery: {
    title: "BİNBİN SUMMER CAMPAIGN",
    description: "BinBin’in yaz kampanyası şehir içindeki scooter yolculuklarını Avrupa’ya seyahat hayaliyle buluşturuyor. Seri, kampanyanın ilk ipuçlarından ana görsellere ve sosyal medya uygulamalarına uzanıyor.",
    sourceUrl: "https://www.behance.net/gallery/231643205/BNBN-SUMMER-CAMPAIGN",
    note: "Melih Şentürk ve Hakan Küçükyılmaz’ın ortak Behance yayını.",
    credits: [
      ["Kreatif direktör", "Hakan Küçükyılmaz"],
      ["Kreatif grup başkanları", "Özhan Yurtseven ve Erkan Şahan"],
      ["Yaratıcı ekip", "Melih Şentürk ve Nisa Alkan"],
      ["Müşteri yöneticisi", "Cemre Ece"],
    ],
    logoSheet: media + "/01-fikir-480.webp",
    items: [
      {
        type: "image",
        src: media + "/01-yaz-kampanyasi.webp",
        alt: "Turkuaz BinBin scooter’ın üzerinde şehir simgeleri ve “Sürdükçe Sınırları Aşıyorsun!” sloganı. Devamında kampanyanın ipucu görselleri, ana afişleri ve sosyal medya serisi yer alıyor.",
        width: 1400,
        height: 11075,
        slices: [
          ["kapak", 1630, "Turkuaz scooter ve şehir simgeleriyle kampanyanın açılış afişi."],
          ["fikir", 2270, "Kampanya fikri ve yolculuğun duraklarını gösteren dört kule."],
          ["ipuclari", 2770, "Kampanyanın ipucu afişleri ve altı semt ile gezi rotasını eşleştiren ilanlar."],
          ["ana-gorseller", 1870, "BinBin yolcuları ve Avrupa’dan şehir manzaralarıyla üç ana görsel."],
          ["sosyal-medya", 2535, "Scooter yolculuklarını Avrupa şehirleriyle buluşturan altı sosyal medya afişi."],
        ].map(([name, height, alt]) => ({
          src: `${media}/01-${name}-1120.webp`,
          mobileSrcSet: `${media}/01-${name}-480.webp 480w, ${media}/01-${name}-768.webp 768w`,
          srcSet: [480, 768, 1120].map(w => `${media}/01-${name}-${w}.webp ${w}w`).join(", "),
          width: 1400, height, alt,
        })),
      },
      {
        type: "image",
        src: media + "/02-kunye.webp",
        alt: "Beyaz zeminde BinBin kampanya ekibinin künyesi ve “Thank you” kapanışı.",
        width: 1400,
        height: 621,
      },
    ],
  },
}
