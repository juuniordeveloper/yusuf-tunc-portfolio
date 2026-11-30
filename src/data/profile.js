// Sitedeki kişisel bilgiler tek yerde. Kendi bilgilerinle değiştir.
export const profile = {
  name: "Yusuf Tunç",
  role: "Front-end Geliştirici",
  greeting: "Merhaba, ben",
  headline: "Tarayıcıda oyunlar ve kullanışlı araçlar geliştiriyorum.",
  summary:
    "JavaScript ile başlayan yolculuğum; Next.js ile web uygulamalarına, Three.js ve Phaser ile tarayıcı oyunlarına uzandı. Temiz arayüzler, akıcı animasyonlar.",
  email: "ytunc1192@gmail.com",
  location: "Türkiye",
  // Girişte sırayla dönen kelimeler: "Tarayıcıda ___ yapan bir front-end geliştiriciyim."
  heroWords: ["oyunlar", "araçlar", "animasyonlar", "deneyimler"],
  copyrightYear: 2026,
};

// Sitede "GitHub ↗" gibi küçük haplar olarak görünür. Linkleri kendi hesaplarınla güncelle.
// Sadece gerçek profil adresleri (ör. linkedin.com/in/...) arama motorları için kişi bilgisine eklenir.
export const socials = [
  { label: "GitHub", href: "https://github.com/juuniordeveloper" },
  { label: "LinkedIn", href: "https://www.linkedin.com/" },
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "X (Twitter)", href: "https://x.com/" },
  { label: "E-posta", href: `mailto:${profile.email}` },
];
