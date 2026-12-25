// Sitedeki kişisel bilgiler tek yerde.
export const profile = {
  name: "Yusuf Tunç",
  role: "Front-end Geliştirici",
  lead: "Oteller ve kafeler için uygulamalar, kişiler için siteler, tarayıcı için oyunlar geliştiriyorum.",
  summary:
    "Next.js ve TypeScript ile web uygulamaları, Three.js ile tarayıcıda çalışan 3B siteler ve oyunlar geliştiriyor. Öne çıkan işleri: Ricam Var, Döküm, Kahve Ortamı, CV Oluşturucu, Karayel, Kor Kalesi ve hidhalilibrahimdemir.com.",
  email: "ytunc1192@gmail.com",
  location: "Türkiye",
  copyrightYear: 2026,
};

// Yalnızca gerçek profil adresleri sitede görünür. "https://www.linkedin.com/" gibi
// ana sayfa adresleri, kendi profilinle değiştirene kadar gizli kalır.
export const socials = [
  { label: "GitHub", href: "https://github.com/juuniordeveloper" },
  { label: "LinkedIn", href: "https://www.linkedin.com/" },
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "X", href: "https://x.com/" },
];

export const about = {
  statement:
    "Bir ekranı güzel yapan, arkasında doğru çalışan şeydir. İkisini birlikte kuruyorum: misafirin gördüğü düğmeyi de, iki kişi aynı anda bastığında ne olacağını da.",
  paragraphs: [
    "JavaScript'i küçük alıştırmalarla öğrendim. Bugün aynı dille otel panelleri, milyon satırlık tablolar ve rüzgârlı bir ada çalışıyor.",
    "Hazır bir kütüphaneye uzanmadan önce işin kendisini anlamaya çalışıyorum. Klavyeyle gezilebilen bir form, telefonda takılmayan bir geçiş ve yavaş bağlantıda bile açılan bir sayfa en çok uğraştığım yerler.",
  ],
};

export const skillGroups = [
  { title: "Arayüz", items: ["React", "Next.js", "TypeScript", "JavaScript", "CSS", "Tailwind CSS"] },
  { title: "Veri ve sunucu", items: ["Node.js", "SQLite", "Drizzle", "DuckDB", "Server-Sent Events"] },
  { title: "3B ve ses", items: ["Three.js", "GLSL", "Canvas", "Web Audio"] },
];
