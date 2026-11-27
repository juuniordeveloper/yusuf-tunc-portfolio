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
  copyrightYear: 2026,
};

// "icon" değeri SocialLinks bileşenindeki ikon tablosuyla eşleşir.
// Linkleri kendi hesaplarınla güncelle.
export const socials = [
  { icon: "github", label: "GitHub", href: "https://github.com/juuniordeveloper" },
  { icon: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/" },
  { icon: "instagram", label: "Instagram", href: "https://www.instagram.com/" },
  { icon: "x", label: "X (Twitter)", href: "https://x.com/" },
  { icon: "mail", label: "E-posta", href: `mailto:${profile.email}` },
];
