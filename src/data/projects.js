// Projelerim bölümündeki kartlar bu listeden üretilir.
// Görseller public/projects klasöründe.
export const projects = [
  {
    slug: "anit-ustasi",
    title: "Anıt Ustası",
    kind: "3B Tarayıcı Oyunu",
    year: "2026",
    accent: "purple",
    description:
      "Dağınık 3B parçaları doğru yuvalarına, doğru sırayla yerleştirerek dünyanın tarihi yapılarını yeniden kurduğun bir bulmaca oyunu. Göbeklitepe'den Tac Mahal'e 41 eser, gerçek çevreleriyle birlikte modellendi.",
    highlights: [
      "7 kıtadan 41 eser, kıta ve zorluğa göre filtreleme",
      "Gerçek ülke sınırlı dünya haritası ve zaman çizelgesi",
      "Gece / gündüz döngüsü, ortam sesleri, bitiş sinematiği",
      "Meydan okuma modu, seri çarpanı ve bilgi kartı koleksiyonu",
      "Türkçe, İngilizce, İtalyanca ve İspanyolca dil desteği",
    ],
    tech: ["JavaScript", "Three.js", "Web Audio", "CSS", "i18n"],
    images: [
      { src: "/projects/anit-ustasi-tacmahal.jpg", alt: "Anıt Ustası: Yamuna kıyısında Tac Mahal bölümü", width: 1600, height: 1000 },
      { src: "/projects/anit-ustasi-parthenon.jpg", alt: "Anıt Ustası: Parthenon bölümünde Akropolis sahnesi", width: 1600, height: 1000 },
      { src: "/projects/anit-ustasi-menu.jpg", alt: "Anıt Ustası: kıtalara ayrılmış bölüm kartları", width: 1600, height: 1000 },
    ],
    links: [],
  },
  {
    slug: "cv-olusturucu",
    title: "CV Oluşturucu",
    kind: "Web Uygulaması",
    year: "2026",
    accent: "petrol",
    description:
      "Formu doldurdukça CV'nin gerçek A4 sayfalarda canlı olarak güncellendiği bir CV hazırlama aracı. Sunucu ve hesap yok; tüm veriler tarayıcıda kalır, PDF olarak tek tıkla indirilir.",
    highlights: [
      "Sayfalara bölünen canlı A4 önizleme, akıllı sayfa sonları",
      "5 şablon: Modern, Klasik, Minimal, Kurumsal, Zaman Çizelgesi",
      "Tıklanabilir linkli PDF ve ATS uyumlu yazdırma",
      "4 dil, açık / koyu tema, mobil uyumlu sekmeler",
      "localStorage verisi Zod ile doğrulanıyor, Vitest testleri",
    ],
    tech: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "Zod", "jsPDF", "Vitest"],
    images: [
      { src: "/projects/cv-editor.png", alt: "CV Oluşturucu: solda form, sağda canlı A4 önizleme", width: 800, height: 500 },
      { src: "/projects/cv-home.png", alt: "CV Oluşturucu: kayıtlı CV kartlarının listesi", width: 800, height: 500 },
      { src: "/projects/cv-dark.png", alt: "CV Oluşturucu: koyu tema ve İspanyolca arayüz", width: 800, height: 500 },
    ],
    links: [{ label: "Kaynak kodu", href: "https://github.com/juuniordeveloper/cv-olusturucu" }],
  },
  {
    slug: "raf-ustasi",
    title: "Raf Ustası",
    kind: "Mobil Bulmaca Oyunu",
    year: "2026",
    accent: "olive",
    description:
      "Meyveleri kasalar arasında taşıyıp aynı türleri bir araya getirdiğin, dolan kasaları müşteri siparişlerine gönderdiğin sakin bir bulmaca oyunu. Oyun mantığı Phaser'dan tamamen ayrı ve test edilmiş.",
    highlights: [
      "Seviyeleri çözen BFS çözücü ve zorluk puanı",
      "Tohumlu (seeded) seviye üretici ve testere dişi zorluk eğrisi",
      "Geri al, +1 kasa, sıkışma tespiti, gizli meyveler",
      "Yıldız, jeton ve seri sistemi; ilerleme localStorage'da",
      "Telefonda dikey, tam ekran oynanacak şekilde tasarlandı",
    ],
    tech: ["TypeScript", "Phaser 4", "Vite", "Vitest"],
    images: [
      { src: "/projects/raf-ustasi-oyun.jpg", alt: "Raf Ustası: meyve dolu kasalar ve sipariş kartları", width: 800, height: 600 },
      { src: "/projects/raf-ustasi-menu.jpg", alt: "Raf Ustası: başlangıç ekranı", width: 800, height: 600 },
    ],
    links: [],
  },
  {
    slug: "kostebek-kim",
    title: "Köstebek Kim?",
    kind: "Mantık Bulmacası",
    year: "2026",
    accent: "petrol",
    description:
      "Köylülerin söylediği ipuçlarını birleştirip aralarına sızmış köstebeği bulduğun tek kişilik bir mantık bulmacası. Masum olduğunu kanıtladığın her köylü yeni bir ipucu verir; yanlış suçlama can götürür.",
    highlights: [
      "Eğitim bölümüyle birlikte 3x3 ve 4x4 ızgaralarda 11 bölüm",
      "Satır, sütun, komşuluk, köşe ve meslek grubu gibi 10 ipucu türü",
      "Her bölümün yalnızca kesin bilgiyle çözülebildiğini doğrulayan çözücü",
      "Köyden kervansaraya uzanan, kilitli bölümleri olan illüstre harita",
      "Yıldız ve altın ilerlemesi localStorage'da, 90'dan fazla test",
    ],
    tech: ["Next.js 16", "React 19", "JavaScript", "CSS Modules", "node:test"],
    images: [
      { src: "/projects/kostebek-oyun.jpg", alt: "Köstebek Kim?: 4x4 köylü ızgarası ve köy defterindeki ipuçları", width: 1600, height: 1000 },
      { src: "/projects/kostebek-harita.jpg", alt: "Köstebek Kim?: bağlar ve kervansaraylar arasından geçen bölüm haritası", width: 1600, height: 1000 },
      { src: "/projects/kostebek-kazandi.jpg", alt: "Köstebek Kim?: üç yıldızla biten bölüm ekranı", width: 1600, height: 1000 },
    ],
    links: [{ label: "Kaynak kodu", href: "https://github.com/juuniordeveloper/find-the-mole" }],
  },
];
