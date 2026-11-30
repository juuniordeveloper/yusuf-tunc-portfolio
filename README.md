# Yusuf Tunç — Portfolyo

**[yusuftunc.com.tr](https://yusuftunc.com.tr)**

Kişisel portfolyo sitem. Next.js ile, TypeScript ve Tailwind kullanmadan, düz JavaScript ve CSS Modules ile yazıldı.

## Öne çıkanlar

- **Açılış animasyonu:** Noktalardan oluşan büyük bir "YT" ekranın ortasında belirir, patlar ve noktalar giriş bölümündeki halkada yeniden birleşir.
- **İnteraktif nokta halkası:** Fare üzerinden geçtiğinde noktalar imlecin gittiği yöne dağılıp yaylanarak yerine döner (canvas, kütüphanesiz).
- **Projeler:** Liquid glass görünümlü 3B coverflow. Ortadaki görsel fareyle hafifçe eğilir; projeler arasında sürükleyerek, yandaki görsellere tıklayarak ya da oklarla geçilir.
- **Hakkımda:** Bento düzeninde tanıtım, sayılar, teknolojiler ve yolculuk.

## SEO ve yapay zekâ görünürlüğü (GEO)

| Dosya | Ne işe yarar |
|---|---|
| `src/app/layout.js` | Başlık, açıklama, canonical, Open Graph / X kartı, robots, doğrulama kodları |
| `src/app/opengraph-image.js` | Link paylaşıldığında çıkan 1200×630 önizleme görseli |
| `src/app/icon.svg`, `src/app/apple-icon.js` | Sekme ikonu ve Apple ana ekran ikonu |
| `src/app/robots.js` | `/robots.txt`: tüm botlara ve yapay zekâ botlarına (GPTBot, ClaudeBot, PerplexityBot…) izin |
| `src/app/sitemap.js` | `/sitemap.xml`: ana sayfa ve proje görselleri |
| `src/components/seo/JsonLd.js` | schema.org verisi: Person, WebSite, ProfilePage ve projeler |
| `src/app/llms.txt/route.js` | `/llms.txt`: yapay zekâ araçları için sitenin düz metin özeti |

Hepsi `src/data/` içindeki verilerden üretilir. Site adresi ve doğrulama kodları ortam değişkenleriyle verilir; örnek için `.env.example` dosyasına bak.

## Teknolojiler

- [Next.js 16](https://nextjs.org) (App Router) ve React 19
- [Motion](https://motion.dev) geçişler ve animasyonlar için
- [react-icons](https://react-icons.github.io/react-icons/) sosyal medya ve arayüz ikonları için
- CSS Modules

## Çalıştırma

Node.js 20.9 veya üstü gerekir.

```bash
npm install
npm run dev
```

Ardından [http://localhost:3000](http://localhost:3000) adresini aç.

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusunu başlatır |
| `npm run build` | Production derlemesi alır |
| `npm start` | Derlenmiş sürümü çalıştırır |
| `npm run lint` | ESLint ile kodu kontrol eder |

## Proje yapısı

```
src/
├── app/                 Sayfa, layout ve genel stiller (renkler, cam yüzey)
├── components/
│   ├── hero/            Giriş bölümü, açılış animasyonu, nokta halkası
│   ├── about/           Hakkımda
│   ├── projects/        Coverflow, açıklama paneli, galeri, sürükleme
│   ├── contact/         İletişim ve alt bilgi
│   ├── nav/             Üst menü
│   ├── social/          Sosyal medya bağlantıları
│   └── ui/              Ortak parçalar (ekrana girince belirme vb.)
├── data/                Kişisel bilgiler, projeler, hakkımda içeriği
└── lib/                 Nokta yerleşimi ve animasyon fiziği
```

İçeriği değiştirmek için `src/data/` klasöründeki dosyaları düzenlemek yeterli.
