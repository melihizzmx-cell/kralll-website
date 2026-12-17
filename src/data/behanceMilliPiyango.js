const media = "/behance/milli-piyango"

const stage = `${media}/rakamlar`

export const rakamlarGallery = {
  title: "Milyonlara Teşekkürler",
  menuArtwork: { src: `${stage}/galano.svg#project`, width: 10468, height: 900 },
  items: [
    {
      type: "film",
      src: `${stage}/film.mp4`,
      poster: `${stage}/film.webp`,
      alt: "Milli Piyango yılbaşı filmi. Yürüyen rakamlarla harfler sahnede bir araya geliyor.",
      width: 1440,
      height: 810,
    },
    {
      type: "loop",
      src: `${stage}/gecit.mp4`,
      poster: `${stage}/gecit.webp`,
      alt: "Altı, sıfırlar ve sekiz kar altında sahneden geçiyor.",
      width: 936,
      height: 576,
    },
    ...[
      { file: "rakam", start: 2, alt: "Sekiz, iki sıfırın arasından geçiyor." },
      { file: "bir", start: 8, alt: "Bir, sahneye gelen harfleri karşılıyor." },
      { file: "harfler", start: 13, alt: "Harfler yan yana dans ediyor." },
    ].map(({ file, start, alt }) => ({
      type: "loop", start, alt, width: 544, height: 544,
      src: `${stage}/${file}.mp4`, poster: `${stage}/${file}.webp`,
    })),
  ],
}

export const milliPiyangoGallery = {
  title: "Hayallere geri sayım başladı",
  titleArtwork: `${media}/kampanya-basligi.svg`,
  description:
    "Milli Piyango’nun yılbaşı çekilişi için hazırlanan bilet satış kampanyasında çeyrek, yarım ve tam bilet sırayla kadraja giriyor. Bir biletin kâğıt kenarı bir sonraki görüntüyü açıyor ve filmin ışıklı çerçevesindeki beş hayali baskıdaki üç bilet rengine bağlıyor.",
  items: [
    {
      type: "loop",
      src: `${media}/01-acilis.mp4`,
      poster: `${media}/01-acilis-poster.webp`,
      alt: "“Hayallere geri sayım başladı” başlığının yanında çeyrek, yarım ve tam bilet sırayla öne çıkıyor.",
      width: 1000,
      height: 600,
    },
    {
      type: "film",
      src: `${media}/02-kampanya-filmi.mp4`,
      poster: `${media}/02-kampanya-filmi-poster.webp`,
      alt: "Milli Piyango yılbaşı çekilişinin 20 saniyelik kampanya filmi.",
      width: 1280,
      height: 720,
    },
    {
      type: "loop",
      src: `${media}/03-biletten-hayale.mp4`,
      poster: `${media}/03-biletten-hayale-poster.webp`,
      alt: "Yeşil biletin kenarı açıldıkça yalı, yat, kat, tarla ve dünya turu hayalleri beliriyor.",
      width: 960,
      height: 540,
    },
    {
      type: "loop",
      src: `${media}/04-film-sahneleri.mp4`,
      poster: `${media}/04-film-sahneleri-poster.webp`,
      alt: "Geri sayım, hayal kartları, büyük ikramiye ve kapanış sahneleri dört karede birlikte oynuyor.",
      width: 1004,
      height: 570,
    },
    {
      type: "image",
      src: `${media}/05-ana-gorsel.webp`,
      alt: "Kırmızı kampanya afişi, bir milyar liralık büyük ikramiye başlığının harf detayları ve biletlerin renkleri.",
      width: 1400,
      height: 1422,
    },
    {
      type: "loop",
      src: `${media}/06-bilet-yelpazesi.mp4`,
      poster: `${media}/06-bilet-yelpazesi-poster.webp`,
      alt: "Çeyrek, yarım ve tam bilet kırmızı bir zeminde yelpaze gibi açılıp kapanıyor.",
      width: 960,
      height: 540,
    },
    {
      type: "image",
      src: `${media}/07-bilet-serisi.webp`,
      alt: "Yeşil, pembe ve mavi biletlerin özgün baskıları ile çeyrek, yarım ve tam bilet fiyatları.",
      width: 1400,
      height: 1437,
    },
  ],
}
