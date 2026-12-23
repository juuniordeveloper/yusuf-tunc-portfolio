// Sitedeki kişisel bilgiler tek yerde.
export const profile = {
  name: "Yusuf Tunç",
  role: "Front-end Geliştirici",
  lead: "Tarayıcıda çalışan oyunlar ve işe yarayan uygulamalar yapıyorum.",
  summary:
    "JavaScript ile başladı; Three.js ile oyunlara, Next.js ile web uygulamalarına uzandı. Karayel ve Kor Kalesi'nde modelleri, dokuları ve sesleri hazır dosyalardan değil koddan üretti.",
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
  title: "Küçük alıştırmalarla başladım, şimdi dünyalar kuruyorum.",
  paragraphs: [
    "JavaScript'i küçük örneklerle öğrendim. Bugün aynı dille fırtınalı bir ada, lav akan bir vadi ve sipariş alan bir kafe çalışıyor.",
    "Oyunun kurallarını görüntüden ayırıp test ediyorum. Akıcı bir geçiş, doğru bir boşluk ve klavyeyle de çalışan bir buton en çok uğraştığım yerler.",
  ],
};

export const skillGroups = [
  { title: "Oyun ve 3B", items: ["Three.js", "Phaser", "Canvas", "Web Audio", "GLSL"] },
  { title: "Web", items: ["React", "Next.js", "CSS", "Tailwind CSS", "Node.js"] },
  { title: "Dil ve araç", items: ["JavaScript", "TypeScript", "Vite", "Vitest", "Git"] },
];
