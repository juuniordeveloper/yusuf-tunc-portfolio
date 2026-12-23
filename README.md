# Yusuf Tunç — Portfolyo

**[yusuftunc.com.tr](https://yusuftunc.com.tr)**

Kişisel portfolyo sitem. Next.js, Three.js, düz JavaScript ve CSS Modules ile yazıldı.

## Fikir: sayfa bir gün

Site sabah 07.00'de açılır. Aşağı kaydırdıkça saat ilerler, gökyüzü değişir, gece olur ve sayfa ertesi sabah biter. Her proje günün bir saatinde durur.

- **Giriş:** Her proje bulutların üstünde uçan gerçek zamanlı bir 3B ada. Kaydırdıkça aralarından geçilir, her biri kendi bölümüne götürür. İsmin harfleri imleç yaklaşınca genişler.
- **Gökyüzü:** Renkler CSS gradyanı, üstündeki bulut, yıldız, kor ve kar tek bir WebGL shader'ı. WebGL yoksa sayfa sade renklerle çalışır.
- **Dokunulan adalar:** Bütün adalar sürüklenince döner. Anıtlar parça parça kurulur, kahve sipariş edilir, kırmızı butona basılır, ejderhaya ateş edilir, fenerin ışığı başlığı aydınlatır.
- **Gerçek modeller:** Adaluna'nın adası, anıtlar, Kor Kalesi'nin kulesi ve Karayel'in feneri doğrudan oyunların kendisinden alındı; kalan her şey kodla kuruluyor.
- **Telefon:** Parçalar ekrana girdikçe yerine oturur, adalar sayfayla birlikte kayar. Kareler yetişmezse çözünürlük kendiliğinden düşer. WebGL yoksa adaların hazır görüntüsü görünür.
- **Canlı oyunlar:** Karayel ve Kor Kalesi geniş ekranda sayfanın içinde, telefonda yeni sekmede açılır.
- Sistemde "hareketi azalt" açıksa animasyonlar durur.

## SEO ve yapay zekâ görünürlüğü (GEO)

| Dosya | Ne işe yarar |
|---|---|
| `src/app/layout.js` | Başlık, açıklama, canonical, Open Graph / X kartı, robots, doğrulama kodları |
| `src/app/opengraph-image.png` | Link paylaşıldığında çıkan 1200×630 önizleme görseli |
| `src/app/icon.svg`, `src/app/apple-icon.png` | Sekme ikonu ve Apple ana ekran ikonu |
| `src/app/robots.js` | `/robots.txt`: tüm botlara ve yapay zekâ botlarına (GPTBot, ClaudeBot, PerplexityBot…) izin |
| `src/app/sitemap.js` | `/sitemap.xml`: ana sayfa ve proje görselleri |
| `src/components/JsonLd.js` | schema.org verisi: Person, WebSite, ProfilePage ve projeler |
| `src/app/llms.txt/route.js` | `/llms.txt`: yapay zekâ araçları için sitenin düz metin özeti |

Görseller dışındakiler `src/data/` içindeki verilerden üretilir. Paylaşım görselindeki isim veya unvan değişirse PNG'nin yeniden hazırlanması gerekir. Site adresi ve doğrulama kodları ortam değişkenleriyle verilir; örnek için `.env.example` dosyasına bak.

## Teknolojiler

- [Next.js 16](https://nextjs.org) (App Router) ve React 19
- [Three.js](https://threejs.org), WebGL ve Canvas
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
├── app/                 Sayfa, layout, genel stiller, SEO dosyaları
├── components/
│   ├── Hero, About, Contact   Giriş, hakkımda ve kapanış
│   ├── Scene, Shots           Proje bölümü ve görselleri
│   ├── Island, World          Adanın sayfadaki yeri ve çizildiği tuval
│   ├── ScrollMotion           Kaydırmayı CSS değişkenlerine çevirir, girişleri başlatır
│   ├── Sky, DayBar            Hava katmanı; saat ve günün programı (menü)
│   └── controls/              Adalara komut veren düğmeler
├── world/
│   ├── stage.js               Tek tuval, tek döngü: hangi ada nerede, ne zaman
│   ├── view.js, surface.js    Adanın kamerası ve ışığı; tuvalin yeri ve çözünürlüğü
│   ├── kit.js, land.js        Ortak malzemeler, şekiller, zemin, ağaç ve bulutlar
│   └── islands/               Her ada kendi dosyasında
├── data/                projects.js, day.js (saat ve gökyüzü), profile.js, site.js
└── lib/                 Shader, görsel seçici, yapılandırılmış veri
public/img/              Her görselin 400, 800 ve 1600 px sürümü
public/models/           Oyunlardan alınan sıkıştırılmış 3B modeller (GLB)
```

### Proje eklemek

1. Görselleri `public/img/<ad>-400.webp`, `-800.webp` ve `-1600.webp` olarak koy, boyutunu `src/data/images.json` dosyasına yaz.
2. Projeyi `src/data/projects.js` listesine, saatini ve gökyüzünü aynı kimlikle `src/data/day.js` listesine ekle.
3. Adasını `src/world/islands/<ad>.js` olarak kur, `src/world/stage.js` içindeki `ISLANDS` listesine ekle. Hazır görüntüsünü `ada-<ad>` adıyla `public/img` içine koy.
4. Adanın girişteki yerini `src/components/Hero.js`, kapanıştaki yerini `src/components/Contact.js` tablosuna yaz.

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

