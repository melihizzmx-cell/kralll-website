import { useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, GalleryHorizontalEnd, Plane } from "lucide-react"
import CaseChapterNav from "./CaseChapterNav"
import CasePresentation, { useSlides } from "./CasePresentation"
import { AnimatedText } from "./ui/animated-text"
import "../styles/binbin-case.css"

const chapters = [
  { id: "opening", label: "Giriş" },
  { id: "visuals", label: "Rotalar" },
  { id: "teasers", label: "İpuçları" },
  { id: "social", label: "Sosyal" },
]

// Artwork windows in the original 1400px-wide board. Each section has its
// own lightweight WebP, so the full board is only needed in the viewer.
const cover = { box: [0, 0, 1400, 1630], alt: "Sürdükçe Sınırları Aşıyorsun! — BinBin yaz kampanyası" }
const concept = { box: [0, 1630, 1400, 2270], alt: "Kampanya fikri ve yolculuğun dört kulesi" }
const routes = [
  {
    from: "Üsküdar", to: "Paris",
    question: "Üsküdar tabelasının arkasında Eyfel’in ne işi var?",
    sign: { box: [61, 5431, 413, 595], alt: "Eyfel Kulesi’nin önünde Üsküdar tabelası" },
    poster: { box: [390, 7716, 621, 776], alt: "Kız Kulesi ile Eyfel Kulesi arasında BinBin yolcusu" },
  },
  {
    from: "Konak", to: "Londra",
    question: "Konak’ta saati öğrenmek için Big Ben’e mi bakıyoruz?",
    sign: { box: [498, 5433, 413, 596], alt: "Big Ben’in önünde Konak tabelası" },
    poster: { box: [723, 6873, 620, 776], alt: "Big Ben ile İzmir Saat Kulesi arasında BinBin yolcusu" },
  },
  {
    from: "Galata", to: "Pisa",
    question: "Fotoğrafta Galata Kulesi var. Konum neden Pisa?",
    sign: { box: [61, 6053, 414, 603], alt: "Pisa Tower konum etiketiyle Galata Kulesi" },
    poster: { box: [58, 6873, 620, 776], alt: "Galata Kulesi ile Pisa Kulesi arasında BinBin yolcusu" },
  },
]
const teasers = [
  { box: [59, 4194, 406, 575], alt: "BinBin sürdükçe seyahat" },
  { box: [498, 4194, 405, 575], alt: "BinBin sürdükçe Avrupa" },
  { box: [935, 4194, 406, 575], alt: "BinBin sürdükçe uzay" },
  { box: [61, 4809, 414, 595], alt: "Alt komşunun oğlu Paris’e gidiyor" },
  { box: [498, 4814, 414, 586], alt: "Konya Ovası’ndan uzaya çıkmak isteyenler için son çağrı" },
  { box: [938, 4811, 401, 582], alt: "İzmir’de kara delik bulundu!" },
  { box: [936, 5433, 413, 596], alt: "Pantheon’un önünde Çatalhöyük tabelası" },
  { box: [500, 6056, 415, 601], alt: "Pantheon konum etiketiyle Çatalhöyük" },
  { box: [935, 6056, 415, 597], alt: "Big Ben konum etiketiyle İzmir Saat Kulesi" },
]
const social = [
  { box: [119, 8568, 569, 811], alt: "Konya’da binersin Avrupa’da inersin" },
  { box: [702, 8568, 569, 811], alt: "Mevlana Müzesi benim Jeu de Paume senin" },
  { box: [122, 9405, 566, 812], alt: "Bursa’da başla Avrupa’da bitir" },
  { box: [711, 9405, 569, 812], alt: "Cumalıkızık’ın sonu Aşk Çeşmesi" },
  { box: [121, 10241, 569, 811], alt: "Irgandı’dan Köln Katedrali’ne uzan" },
  { box: [712, 10241, 570, 811], alt: "Çatalhöyük’te binersin Pantheon’da inersin" },
]
const slides = [cover, concept, ...routes.flatMap(route => [route.sign, route.poster]), ...teasers, ...social]

function Artwork({ item, sheet, full = false }) {
  const [x, y, width, height] = item.box
  let top = 0
  const slice = sheet.slices.find(part => {
    if (y < top + part.height) return true
    top += part.height
    return false
  })
  return (
    <span className="bb-art" style={{ "--bb-ratio": width / height }}>
      <img src={full ? sheet.src : slice.src} alt={item.alt} loading={full ? "eager" : "lazy"} draggable="false"
        style={{ width: (sheet.width / width * 100) + "%", left: (-x / width * 100) + "%",
          top: (((full ? 0 : top) - y) / height * 100) + "%" }} />
    </span>
  )
}

function Print({ item, sheet, open }) {
  return (
    <button type="button" className="bb-print" aria-haspopup="dialog" onClick={() => open(item)}>
      <Artwork item={item} sheet={sheet} />
      <Expand size={17} className="bb-expand" aria-hidden="true" />
    </button>
  )
}

// Follow the contours of the original scooter, including the gaps between
// its towers, frame and spokes. The road behind it can then move separately.
const silhouette = `M351 250L414 255Q420 247 436 253L442 258L455 260Q460 236 483 241L509 245Q517 246 536 266
  L554 269Q560 261 571 263L664 275C694 273 690 319 670 316L581 308Q565 315 552 303L533 373
  L516 416Q541 414 537 427L529 466Q527 480 504 476L499 500Q523 498 517 518L509 551
  Q506 564 485 560L479 598L485 601L474 651L466 651L451 713L487 843L487 789L509 789
  L502 634L501 622L516 618L515 577L528 557L531 545L534 558L548 579L558 554L559 531
  L575 485L593 528L594 550L615 589L619 605L619 653L639 617L639 605L646 601L674 540
  L670 524L675 487L681 528L678 540L708 606L703 548L725 535L728 481C712 455 822 447 833 482
  L829 492L822 549L839 558L829 617L819 674L814 731L807 787C868 766 902 801 915 858
  Q917 869 904 868C913 964 859 1047 791 1003L769 975L606 1016Q571 1026 522 1023
  L532 1096Q552 1110 537 1115Q520 1119 519 1102L502 1022Q461 1014 455 998L450 977
  L447 997L434 991C427 1115 324 1169 264 1092C210 1022 260 927 303 900Q267 894 331 872
  L347 862L362 860L367 838L358 833L364 814L393 699L407 637L401 633L414 584L422 583
  L475 361L485 318Q485 308 462 294L442 291Q439 302 426 298Q411 310 395 300L358 306
  Q346 301 354 295L389 288L348 282Q329 269 351 250Z
  M420 841L402 870L417 898L445 927Z M349 952L362 957L353 979Z M309 1046L330 1029L319 1065Z
  M338 1067L349 1035L360 1058Z M802 885L822 866L814 884Z`

function Ride({ src }) {
  return (
    <svg className="bb-ride" viewBox="230 232 700 910" aria-hidden="true">
      <defs><clipPath id="bb-cut"><path clipRule="evenodd" d={silhouette} /></clipPath></defs>
      <image href={src} clipPath="url(#bb-cut)" width="1120" height="1304" />
    </svg>
  )
}

function Road() {
  return (
    <svg className="bb-road" viewBox="0 0 760 600" fill="none" aria-hidden="true">
      <path fill="#4893ed" d="M-60 650C136 563 48 262 256 277S470 4 662 110Q738 143 826 60V650Z" />
      <path id="bb-road-line" d="M-80 701C60 502 230 333 183 236C133 133 19 300 128 430C238 563 470 575 592 412C737 217 816 172 950 281" />
      <use href="#bb-road-line" stroke="#ffca32" strokeWidth="82" />
      <use className="bb-lanes" href="#bb-road-line" stroke="#fff9db" strokeWidth="4" strokeDasharray="22 16" />
      <path stroke="white" strokeLinecap="round" strokeWidth="5" d="M149 149l-26 -26m48 8l-9 -37m-27 82l-34 -8M619 468l31 9m-48 14l22 25" />
      <path fill="#fffbe5" d="M84 379q3 26 26 26q-23 0-26 26q-3-26-26-26q23 0 26-26M630 203q4 39 35 39q-31 0-35 39q-4-39-35-39q31 0 35-39M667 170q2 18 16 18q-14 0-16 18q-2-18-16-18q14 0 16-18" />
    </svg>
  )
}

function Hero({ project, sheet, open }) {
  function steer(event) {
    if (event.pointerType !== "mouse") return
    const area = event.currentTarget
    const { left, width } = area.getBoundingClientRect()
    area.style.setProperty("--steer", (event.clientX - left) / width - .5)
  }

  return (
    <header id="pd-opening" className="bb-hero" onPointerMove={steer}
      onPointerLeave={event => event.currentTarget.style.removeProperty("--steer")}>
      <div className="bb-intro">
        <div className="bb-logo">
          <svg viewBox="162 699 156 46" aria-label={project.brand} role="img">
            <defs>
              <filter id="bb-white" colorInterpolationFilters="sRGB">
                <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  4 0 0 0 -3" />
              </filter>
            </defs>
            <image href={project.gallery.logoSheet} width="480" height="778" filter="url(#bb-white)" />
          </svg>
          <span>{project.subtitle}<span className="sr-only"> {project.year}</span></span>
        </div>
        <h2 id="pd-title" aria-label={project.campaignTitle}>
          {project.campaignTitle.split(" ").map(word => (
            <AnimatedText key={word} text={word} fontSize="inherit" minWeight={645} maxWeight={790}
              animationDuration={2.45} delayMultiplier={.19} />
          ))}
        </h2>
        <button type="button" className="bb-start" onClick={() => open(cover)} aria-haspopup="dialog">
          <GalleryHorizontalEnd size={19} aria-hidden="true" /> Sunumu aç
        </button>
      </div>
      <div className="bb-scene">
        <Road />
        <div className="bb-stamp" aria-hidden="true">
          <Plane fill="currentColor" strokeWidth={1.3} />
          <span>{project.year}</span>
        </div>
        <button type="button" className="bb-scooter" aria-haspopup="dialog" aria-label="BinBin kampanya kapağını aç"
          onClick={() => open(cover)}>
          <Ride src={sheet.slices[0].src} />
        </button>
      </div>
    </header>
  )
}

function Routes({ sheet, open }) {
  const { index, select, swipe } = useSlides(routes.length)
  const route = routes[index]
  return (
    <section className="bb-routes bb-block" id="pd-visuals" aria-labelledby="bb-route-title">
      <div>
        <h3 id="bb-route-title">Nereden nereye?</h3>
        <p>{route.question} BinBin’in yaz kampanyasında her sürüşü bir Avrupa yolculuğu gibi hayal ettik.</p>
        <div className="bb-choices" role="group" aria-label="Rota seç">
          {routes.map(({ from, to }, i) => (
            <button type="button" key={from} onClick={() => select(i)} aria-pressed={index === i}>
              <span>{from}</span><span className="bb-flight"><Plane size={18} fill="currentColor" aria-hidden="true" /></span>
              <span>{to}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="bb-pairs" {...swipe}>
        <div key={index}>
          <Print item={route.sign} sheet={sheet} open={open} />
          <Print item={route.poster} sheet={sheet} open={open} />
        </div>
        <span className="sr-only" aria-live="polite">{route.from} – {route.to}</span>
      </div>
    </section>
  )
}

function Strip({ id, title, items, sheet, open }) {
  const rail = useRef(null)
  const [edges, setEdges] = useState({ first: true, last: false })
  useEffect(() => {
    const node = rail.current
    const update = () => {
      const first = node.scrollLeft < 2
      const last = node.scrollLeft + node.clientWidth >= node.scrollWidth - 2
      setEdges(old => old.first === first && old.last === last ? old : { first, last })
    }
    const observer = new ResizeObserver(update)
    observer.observe(node)
    node.addEventListener("scroll", update, { passive: true })
    return () => {
      observer.disconnect()
      node.removeEventListener("scroll", update)
    }
  }, [])

  function step(delta) {
    const node = rail.current
    const cards = Array.from(node.children)
    if (delta < 0) cards.reverse()
    const next = cards.find(card => (card.offsetLeft - node.scrollLeft) * delta > 2)
    if (next) node.scrollTo({ left: next.offsetLeft })
  }

  return (
    <section id={"pd-" + id} className="bb-strip bb-block" aria-labelledby={"bb-" + id}>
      <div className="bb-heading">
        <h3 id={"bb-" + id}>{title}</h3>
        <button type="button" disabled={edges.first} aria-label="Önceki afiş" onClick={() => step(-1)}><ArrowLeft size={20} /></button>
        <button type="button" disabled={edges.last} aria-label="Sonraki afiş" onClick={() => step(1)}><ArrowRight size={20} /></button>
      </div>
      <div className="bb-rail" ref={rail}>
        {items.map(item => <Print key={item.alt} item={item} sheet={sheet} open={open} />)}
      </div>
    </section>
  )
}

function Credits({ gallery }) {
  return (
    <section className="bb-credits" aria-labelledby="bb-credit-title">
      <div className="bb-ticket">
        <h3 id="bb-credit-title">Künye</h3>
        <dl>
          {gallery.credits.map(([role, name]) => <div key={role}><dt>{role}</dt><dd>{name}</dd></div>)}
        </dl>
        <a href={gallery.items[1].src} target="_blank" rel="noopener noreferrer">Orijinal künye <ArrowUpRight size={17} /></a>
      </div>
      <div className="bb-links">
        <span>{gallery.note}</span>
        <a href={gallery.items[0].src} target="_blank" rel="noopener noreferrer">Tam pafta <ArrowUpRight size={17} /></a>
        <a href={gallery.sourceUrl} target="_blank" rel="noopener noreferrer">Behance <ArrowUpRight size={17} /></a>
      </div>
    </section>
  )
}

export default function BinbinCase({ project, scrollRef }) {
  const [sheet] = project.gallery.items
  const [selected, setSelected] = useState(null)
  const open = item => setSelected(slides.indexOf(item))
  return (
    <>
      <CaseChapterNav chapters={chapters} scrollRootRef={scrollRef} />
      <Hero project={project} sheet={sheet} open={open} />
      <Routes sheet={sheet} open={open} />
      <Strip id="teasers" title="İlk ipuçları" items={teasers} sheet={sheet} open={open} />
      <Strip id="social" title="Sosyal medya" items={social} sheet={sheet} open={open} />
      <Credits gallery={project.gallery} />
      {selected !== null && (
        <CasePresentation title={project.campaignTitle} items={slides} initial={selected} source={sheet.src}
          onDismiss={() => setSelected(null)} renderSlide={item => <Artwork item={item} sheet={sheet} full />} />
      )}
    </>
  )
}
