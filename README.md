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
| `src/app/opengraph-image.png` | Link paylaşıldığında çıkan 1200×630 önizleme görseli |
| `src/app/icon.svg`, `src/app/apple-icon.png` | Sekme ikonu ve Apple ana ekran ikonu |
| `src/app/robots.js` | `/robots.txt`: tüm botlara ve yapay zekâ botlarına (GPTBot, ClaudeBot, PerplexityBot…) izin |
| `src/app/sitemap.js` | `/sitemap.xml`: ana sayfa ve proje görselleri |
| `src/components/seo/JsonLd.js` | schema.org verisi: Person, WebSite, ProfilePage ve projeler |
| `src/app/llms.txt/route.js` | `/llms.txt`: yapay zekâ araçları için sitenin düz metin özeti |

Görseller dışındakiler `src/data/` içindeki verilerden üretilir. Paylaşım görselindeki isim veya unvan değişirse PNG'nin yeniden hazırlanması gerekir. Site adresi ve doğrulama kodları ortam değişkenleriyle verilir; örnek için `.env.example` dosyasına bak.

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

## Yayınlama

Site [GitHub Pages](https://pages.github.com) üzerinde, `yusuftunc.com.tr` alan adıyla yayınlanır.

- `next.config.mjs` içindeki `output: "export"` ayarı siteyi `out/` klasörüne sabit HTML dosyaları olarak çıkarır.
- `main` dalına her push'ta `.github/workflows/deploy.yml` siteyi derler ve Pages'e yükler. Durumu repo sayfasındaki **Actions** sekmesinden izleyebilirsin.
- Alan adı `public/CNAME` dosyasında ve repo **Settings → Pages** bölümünde tanımlı.
- Google / Bing doğrulama kodlarını repo **Settings → Secrets and variables → Actions → Variables** bölümüne `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` ve `NEXT_PUBLIC_BING_SITE_VERIFICATION` adıyla ekle; sonraki yayında sayfaya eklenir.

Yerelde derlenmiş hâli denemek için:

```bash
npm run build
npx serve out
```

