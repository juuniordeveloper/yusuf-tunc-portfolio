# Yusuf Tunç — Portfolyo

**[yusuftunc.com.tr](https://yusuftunc.com.tr)**

Kişisel portfolyo sitem. Next.js, düz JavaScript ve CSS Modules ile yazıldı.

## Fikir: her proje kendini göstersin

Site projeleri anlatmak yerine çalışırken gösterir. Her bölüm projenin kendi rengini taşır ve projenin yaptığı işi tek bir hareketle anlatır.

- **Giriş:** Projeler, "Yusuf Tunç" yazısının harflerinin içinden görünür. Kaydırınca T harfinin içinden geçilir ve ilk projenin kapısına varılır.
- **Halil İbrahim Demir:** Sitenin kendi filmi. Alttaki duraklara basınca film o ana gider.
- **Ricam Var:** Misafirin telefonu ile otelin paneli 3B bir sahnede karşı karşıya durur; konuşan taraf öne döner.
- **Döküm:** Ekrana dağılmış iki bin kare, sorulan soruya göre yeni bir grafiğe dökülür.
- **Kahve Ortamı:** Dört telefon sırayla öne döner, sipariş ilerledikçe bütün sahne renk değiştirir.
- **CV Oluşturucu:** Beş şablon havada dönerek gelir, üst üste dizilir.
- **Karayel ve Kor Kalesi:** İki oyun eğik bir kenarla yer değiştirir; oyunlar sayfanın içinde oynanır.
- **Proje sayfaları:** Her projenin `/projeler/<ad>` adresinde ayrıntılı bir sayfası var.

Sahneler ekrana sabitlenir ve kaydırmayla ilerler, ama kaydırmanın kendisi ele geçirilmez. Ekranda olmayan film oynamaz; sistemde "hareketi azalt" açıksa sahneler adım adım, hareketsiz değişir.

## SEO ve yapay zekâ görünürlüğü (GEO)

| Dosya | Ne işe yarar |
|---|---|
| `src/app/layout.js` | Başlık, açıklama, canonical, Open Graph / X kartı, robots, doğrulama kodları |
| `src/app/opengraph-image.png` | Link paylaşıldığında çıkan 1200×630 önizleme görseli |
| `src/app/icon.svg`, `src/app/apple-icon.png` | Sekme ikonu ve Apple ana ekran ikonu |
| `src/app/robots.js` | `/robots.txt`: tüm botlara ve yapay zekâ botlarına (GPTBot, ClaudeBot, PerplexityBot…) izin |
| `src/app/sitemap.js` | `/sitemap.xml`: ana sayfa, proje sayfaları ve görselleri |
| `src/components/JsonLd.js` | schema.org verisi: Person, WebSite, ProfilePage ve projeler |
| `src/app/llms.txt/route.js` | `/llms.txt`: yapay zekâ araçları için sitenin düz metin özeti |

Görseller dışındakiler `src/data/` içindeki verilerden üretilir. Paylaşım görselindeki isim veya unvan değişirse PNG'nin yeniden hazırlanması gerekir. Site adresi ve doğrulama kodları ortam değişkenleriyle verilir; örnek için `.env.example` dosyasına bak.

## Teknolojiler

- [Next.js 16](https://nextjs.org) (App Router) ve React 19
- CSS Modules, kaydırmaya bağlı CSS animasyonları, CSS 3B dönüşümleri, View Transitions
- Canvas (girişteki harf penceresi ve Döküm'ün grafiği)
- [Mona Sans](https://fonts.google.com/specimen/Mona+Sans) değişken yazı tipi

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
├── app/
│   ├── page.js                Ana sayfa: bölümlerin sırası
│   ├── projeler/[slug]/       Proje sayfaları, tek şablon
│   └── globals.css            Renkler, yazı ölçüleri, ortak kurallar
├── components/
│   ├── Header, About, Contact
│   ├── Opening                Giriş: isim penceresi ve ilk projenin filmi
│   ├── Scene                  Ekrana sabitlenen sahnenin ortak iskeleti
│   ├── Film, Picture          Film oynatıcı ve görsel
│   └── scenes/                Her projenin kendi sahnesi
├── data/                projects.js, profile.js, site.js, images.json, name.js (harf çizgileri)
└── lib/                 Sahne ilerlemesi, harf penceresi, Döküm animasyonu, yapılandırılmış veri
public/img/              Her görselin 400, 800 ve 1600 px sürümü
public/film/             Geniş ve dar ekran için filmler (H.264)
```

### Proje eklemek

1. Görselleri `public/img/<ad>-400.webp`, `-800.webp` ve `-1600.webp` olarak koy, boyutunu `src/data/images.json` dosyasına yaz.
2. Projeyi `src/data/projects.js` listesine ekle; `fill`, girişteki harflerin içinden görünen 16:9 görselin adıdır. Girişteki liste, proje sayfası, site haritası ve yapılandırılmış veri buradan üretilir.
3. Yeni bir renk gerekiyorsa `src/app/globals.css` içine `[data-tone="..."]` olarak yaz.
4. Ana sayfadaki sahnesini `src/components/scenes/` içinde kur ve `src/app/page.js` içine ekle.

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

