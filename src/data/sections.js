// Sol menüdeki "İşlerim" dışındaki bölümlerin içerikleri.
// Yeni bir not, referans veya arşiv kaydı eklemek için ilgili
// listeye yeni bir satır eklemen yeterli.

// "hakkimda" diğer bölümlerden farklı, kendi editoryal düzenini kullanan
// yapılandırılmış bir obje (bkz. AboutPanelContent.jsx) — SectionPanel.jsx
// sectionId==="hakkimda" olduğunda bu şekli generic body/list/timeline/
// quotes/contact render'ı yerine özel bir bileşene devrediyor. Metni
// güncellemek için yalnızca bu objeyi değiştirmen yeterli.
export const sections = {
  hakkimda: {
    title: "Hakkımda",
    eyebrow: "About / Hakkımda",
    titleLines: [
      "I build visual worlds",
      "where ideas, art direction",
      "and technology meet.",
    ],
    titleAccentWord: "technology",
    biography: [
      "Melih Şentürk is an Art Director and AI Creative working across advertising, visual storytelling, image direction and motion.",
      "He started his advertising career while studying Public Relations and Advertising at Sakarya University. Today, he combines traditional art direction with AI-native production methods to turn ideas into distinctive visual worlds.",
    ],
    timeline: [
      { year: "2001", text: "Born in Trabzon." },
      { year: "2021", text: "Started working in advertising." },
      { year: "2024", text: "Expanded his practice into AI-driven image and motion production." },
      { year: "NOW", text: "Building ideas across art direction, AI and visual storytelling." },
    ],
    principlesTitle: "A few things I believe",
    principles: [
      { index: "01", text: "Ideas come before tools." },
      { index: "02", text: "Images need intention." },
      { index: "03", text: "Curiosity keeps the work moving." },
    ],
    currentlyTitle: "Currently exploring",
    currentlyExploring: [
      "AI-native creative processes",
      "Motion and moving image",
      "Visual systems",
      "Character-driven advertising",
    ],
    // Doğrulanabilir gerçek bir konum/müsaitlik bilgisi geldiğinde bu alanı
    // güncellemek yeterli; boş bırakılırsa satır hiç render edilmez.
    statusLine: "Based in Türkiye. Open to selected collaborations.",
    closingCta: {
      line1: "Have something interesting in mind?",
      line2: "Let's talk.",
      targetSection: "iletisim",
    },
  },
  motion: {
    title: "Still taking shape.",
    eyebrow: "Motion",
    eyebrowLang: "en",
    body: ["New work will appear here."],
  },
  "image-direction": {
    title: "Still taking shape.",
    eyebrow: "Image Direction",
    eyebrowLang: "en",
    body: ["New work will appear here."],
  },
  playground: {
    title: "Still taking shape.",
    eyebrow: "Playground",
    eyebrowLang: "en",
    body: ["New work will appear here."],
  },
  // "notlar" da (hakkimda/iletisim gibi) generic list render'ı yerine kendi
  // bileşenine sahip — DailySignalContent.jsx, kullanıcının yerel takvim
  // gününden deterministik olarak üretilen "Daily Signal"ı gösteriyor
  // (bkz. src/lib/dailySignal.js + src/data/dailySignal.js). Bu yüzden
  // burada statik bir liste yok; title/eyebrow yalnızca aria-label ve
  // SectionPanel'in genel çerçevesi için kullanılıyor.
  notlar: {
    title: "Not Defteri",
    eyebrow: "Notlar",
  },
  "ai-arsiv": {
    title: "AI Arşivi",
    eyebrow: "Arşiv",
    list: [
      { title: "Üretken görsel stil testleri", meta: "2026" },
      { title: "Prompt tabanlı marka kimliği denemeleri", meta: "2025" },
      { title: "AI destekli moodboard süreçleri", meta: "2025" },
    ],
  },
  referanslar: {
    title: "Referanslar",
    eyebrow: "Referanslar",
    quotes: [
      { text: "Fikirleri sadece görsel değil, sistem olarak kuruyor.", meta: "Ekip Arkadaşı" },
      { text: "Detaylara karanlıkta bile dikkat eden biri.", meta: "Proje Ortağı" },
    ],
  },
  // "iletisim" da (hakkimda gibi) kendi içerik bileşenine sahip —
  // ContactPanelContent.jsx, gerçek iletişim bilgilerini kopyala/mailto
  // etkileşimiyle birlikte render ediyor (bkz. SectionPanel.jsx).
  iletisim: {
    title: "İletişim",
    eyebrow: "İLETİŞİM",
    description: "Yeni bir proje, iş birliği ya da sadece merhaba demek için:",
    email: "melihsenturkwork@gmail.com",
    socials: [
      { label: "Instagram", url: "https://www.instagram.com/mlhsntr/" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/melih-%C5%9Fent%C3%BCrk-790b90225/" },
      { label: "Behance", url: "https://www.behance.net/mlhsntrk" },
    ],
    copyLabels: {
      idle: "Adresi kopyala",
      success: "Kopyalandı",
    },
  },
}
