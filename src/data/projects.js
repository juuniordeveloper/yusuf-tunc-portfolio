// Projeler, sayfadaki günün sırasıyla. Görseller public/img içinde: <ad>-400/800/1600.webp
// fit: başlığın harf boyu / alan genişliği (%), tek satırda ve kelimeler alt alta dizilince.
// play: tarayıcıda açılan canlı sürüm, source: herkese açık kaynak kodu.
export const projects = [
  {
    slug: "cv-olusturucu",
    title: "CV Oluşturucu",
    kind: "Web uygulaması",
    year: "2026",
    fit: [10.9, 14.2],
    description:
      "Formu doldurdukça CV'n gerçek A4 sayfalarda canlı olarak oluşuyor. Hesap açmak yok, sunucu yok. Bilgilerin tarayıcında kalıyor, PDF tek tıkla iniyor.",
    highlights: [
      "Modern, Klasik, Minimal, Kurumsal ve Zaman Çizelgesi şablonları",
      "Sayfa sonlarını akıllıca bölen canlı A4 önizleme",
      "Tıklanabilir linkli PDF ve ATS uyumlu yazdırma",
      "4 dil, açık ve koyu tema",
    ],
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Zod", "jsPDF", "Vitest"],
    shots: [
      { name: "cv-modern", label: "Modern", alt: "CV Oluşturucu'da Modern şablon: solda form, sağda canlı A4 önizleme" },
      { name: "cv-kurumsal", label: "Kurumsal", alt: "Aynı CV, Kurumsal şablonla" },
      { name: "cv-zaman", label: "Zaman Çizelgesi", alt: "Aynı CV, Zaman Çizelgesi şablonuyla" },
    ],
    source: "https://github.com/juuniordeveloper/cv-olusturucu",
  },
  {
    slug: "adaluna",
    title: "Adaluna",
    kind: "3B birleştirme oyunu",
    year: "2026",
    fit: [24.3, 24.1],
    description:
      "Eşyaları birleştirerek terk edilmiş bir adayı yeniden canlandırdığın sakin bir oyun. Her yeni yapıyla ada büyüyor, sakinleri geri dönüyor ve gün geceye kavuşuyor.",
    highlights: [
      "5 bölgede onarılacak 22 yer",
      "Birleştirilecek 44 eşya ve 5 üretici",
      "Kendi istekleri olan 6 hayvan karakter",
      "Türkçe, İngilizce, Fransızca ve İspanyolca; internetsiz de çalışıyor",
    ],
    tech: ["Three.js", "JavaScript", "Web Audio", "esbuild"],
    shots: [
      { name: "adaluna-oyun", alt: "Adaluna: turkuaz denizin ortasında onarılmış ada ve birleştirme tahtası" },
      { name: "adaluna-tahta", alt: "Adaluna: eşyalarla dolu birleştirme tahtası" },
    ],
  },
  {
    slug: "anit-ustasi",
    title: "Anıt Ustası",
    kind: "3B yapboz oyunu",
    year: "2026",
    fit: [14.3, 24.1],
    description:
      "Dünyanın tarihi yapılarını parça parça, doğru sırayla yeniden kuruyorsun. Göbeklitepe'den Tac Mahal'e 41 eser, kendi çevresiyle birlikte modellendi.",
    highlights: [
      "7 kıtadan 41 eser ve ülke sınırlı bir dünya haritası",
      "Gece gündüz döngüsü, ortam sesleri ve bitiş sinematiği",
      "Meydan okuma modu ve bilgi kartı koleksiyonu",
      "Türkçe, İngilizce, İtalyanca ve İspanyolca",
    ],
    tech: ["Three.js", "JavaScript", "Web Audio", "CSS"],
    shots: [
      { name: "anit-sahne-tacmahal", alt: "Anıt Ustası: Yamuna kıyısında Tac Mahal bölümü" },
      { name: "anit-sahne-parthenon", alt: "Anıt Ustası: Akropolis'te Parthenon bölümü" },
      { name: "anit-menu", alt: "Anıt Ustası: kıtalara ayrılmış bölüm kartları" },
    ],
  },
  {
    slug: "kahve-ortami",
    title: "Kahve Ortamı",
    kind: "QR ile sipariş sistemi",
    year: "2026",
    fit: [11.5, 22.8],
    description:
      "Masadaki QR kodu okut, siparişini ver, yerinden kalkma. Sipariş anında baristanın ekranına düşüyor. Kahve hazır olunca telefonun çalıyor, titriyor ve ekranı yeşile dönüyor.",
    highlights: [
      "Barista ekranı, menü yönetimi ve günlük özet",
      "Her masaya özel, imzalı QR kod",
      "Canlı bağlantıyla anında güncellenen sipariş durumu",
      "Fiyatlar sunucuda hesaplanıyor, sipariş sıklığı sınırlı",
    ],
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Zod", "Server-Sent Events"],
    shots: [
      { name: "kahve-panel", alt: "Kahve Ortamı: yeni, hazırlanan ve hazır siparişlerin barista ekranı" },
      { name: "kahve-tanitim", alt: "Kahve Ortamı: tanıtım sayfası, Sıra yok. Sadece kahve." },
    ],
  },
  {
    slug: "kirmizi-buton",
    title: "Kırmızı Buton",
    kind: "Tıklama oyunu",
    year: "2026",
    fit: [11.9, 22.9],
    description:
      "Ortada bir buton var ve basmamak elde değil. Güçlü Parmak'la başlıyor, Kara Delik'le bitiyor. Buradaki de basılıyor, dene.",
    highlights: [
      "Güçlü Parmak'tan Kara Delik'e 12 üretici",
      "Kombo çarpanı ve kaçırılmaması gereken altın parıltı",
      "Araştırmalar, kilometre taşları ve gizli başarımlar",
      "Kütüphane yok: saf JavaScript, Canvas ve Web Audio",
    ],
    tech: ["JavaScript", "Canvas", "Web Audio", "CSS"],
    shots: [
      { name: "buton-sahne", alt: "Kırmızı Buton: butonun çevresinde büyüyen makineler" },
      { name: "buton-kombo", alt: "Kırmızı Buton: 40'lık kombo anı" },
    ],
  },
  {
    slug: "kor-kalesi",
    title: "Kor Kalesi",
    kind: "3B kule savunma",
    year: "2026",
    fit: [16.2, 26.5],
    description:
      "Yanardağın içinde tek bir kule ve tek bir can. Lavın üstündeki yollara silahlarını kur, her üç bölümde bir kart seç ve Kıyamet Lordu gelene kadar dayan.",
    highlights: [
      "Birleşerek oyunu değiştiren 32 kart",
      "3. seviyede iki ayrı yola ayrılan silahlar",
      "Modeller, dokular ve sesler tamamen koddan",
      "Dengeyi sınayan bot, 6 dil ve Android sürümü",
    ],
    tech: ["Three.js", "JavaScript", "Vite", "Capacitor", "node:test"],
    shots: [
      { name: "kor-savas", alt: "Kor Kalesi: lav yollarında ejderhalara ateş eden silahlar" },
      { name: "kor-baslik", alt: "Kor Kalesi: yanardağın önünde açılış ekranı" },
      { name: "kor-ejder", alt: "Kor Kalesi: Kıyamet Lordu'nun geldiği an" },
    ],
    play: "https://juuniordeveloper.github.io/tower-defense/",
    source: "https://github.com/juuniordeveloper/tower-defense",
  },
  {
    slug: "karayel",
    title: "Karayel",
    kind: "Hikâyeli korku oyunu",
    year: "2026",
    fit: [28.6, 28.6],
    description:
      "1985, Kuzgun Adası. Fenerin yeni bekçisi sensin ve lamba yedi gece boyunca yanık kalmalı. Sudan çıkanlar ışığı sevmiyor.",
    highlights: [
      "7 gece, bir batık ve 2 farklı son",
      "Her biri ayrı kuralla avlanan 6 düşman",
      "Tek bir model, görsel ya da ses dosyası yok; hepsi kodla üretiliyor",
      "42 bin ot yaprağı, hacimsel fener ışığı ve 3B ses",
    ],
    tech: ["Three.js", "GLSL", "Web Audio", "JavaScript"],
    shots: [
      { name: "karayel-kar", alt: "Karayel: kar altında yanan fener" },
      { name: "karayel-cocuk", alt: "Karayel: karanlıkta bekleyen çocuk" },
      { name: "karayel-son-gece", alt: "Karayel: son gecede fırtına" },
      { name: "karayel-meltem", alt: "Karayel: Meltem batığının içi" },
    ],
    play: "https://juuniordeveloper.github.io/karayel/",
    source: "https://github.com/juuniordeveloper/karayel",
  },
];
