// Projeler, ana sayfadaki sırasıyla. Görseller public/img içinde: <ad>-400/800/1600.webp
//
// title    başlık                     kind    tek satırda ne olduğu
// line     girişteki listede görünür  lead    bölümdeki kısa anlatım
// cover    girişteki çerçevenin görseli
// tone     bölümün rengi (src/app/globals.css)
// live     açılabilen canlı sürüm     play    tarayıcıda oynanan oyun     source  herkese açık kod
// story    proje sayfasındaki anlatım: başlık, metin ve ekranlar
export const projects = [
  {
    slug: "halil-ibrahim-demir",
    title: "Halil İbrahim Demir",
    kind: "Kişisel site",
    tone: "gece",
    cover: "hid-koridor",
    fill: "dolgu-halil-ibrahim-demir",
    line: "Kapısından girilen bir site",
    lead: "Kapı açılıyor, 3B bir galeri koridorunda yürüyorsun. Koridorun sonunda dünya küresi, Türkiye'nin seçim haritası ve gün batımında Diyarbakır var.",
    tech: ["Next.js", "React", "Three.js"],
    live: "https://hidhalilibrahimdemir.com",
    story: [
      {
        title: "Menü yerine koridor",
        text: "Biyografi, ziyaretler ve gündem aynı binanın duvarlarında asılı. Kaydırdıkça ilerliyorsun, yaklaştığın çerçevenin yazısı yanında beliriyor. Acelesi olan üstteki menüden istediği bölüme atlıyor.",
        shots: ["hid-koridor", "hid-isik"],
      },
      {
        title: "Küreden şehre tek hareket",
        text: "Dünya dönerek yaklaşıyor, Türkiye haritaya dönüşüyor. Harita milletvekili dağılımını yıllara göre gösteriyor ve iki seçimi karşılaştırabiliyor.",
        shots: ["hid-dunya", "hid-harita"],
      },
      {
        title: "Son durak: Dicle",
        text: "İletişim formu, Dicle kıyısında gün batımının üstünde açılıyor. Surlar, köprü ve su da üç boyutlu bir sahne; ışıklar suda titreşiyor.",
        shots: ["hid-sehir"],
      },
    ],
  },
  {
    slug: "ricam-var",
    title: "Ricam Var",
    kind: "Otel istek sistemi",
    year: "2026",
    tone: "pirinc",
    cover: "rv-oda",
    fill: "dolgu-ricam-var",
    line: "Odadaki QR'dan resepsiyona",
    lead: "Misafir odadaki QR kodu okutup havlu istiyor, yemek söylüyor, spa saati ayırtıyor. İstek otelin paneline düşüyor, onay misafirin telefonuna dönüyor.",
    tech: ["Next.js", "TypeScript", "SQLite", "Drizzle", "Three.js"],
    story: [
      {
        title: "Uygulama yok, hesap yok",
        text: "QR kod doğrudan odanın sayfasını açıyor. İlk istekte girişte verilen altı haneli kod bir kez soruluyor, böylece eski misafir istek gönderemiyor. İsim, kimlik ya da telefon istenmiyor. Ekranlar Türkçe, İngilizce ve Arapça.",
        shots: ["rv-oda", "rv-istek", "rv-zil"],
      },
      {
        title: "Her istek doğru ekipte",
        text: "Mutfak yemekleri, kat hizmetleri havluyu, spa kendi saatlerini görüyor. Yeni istek zil sesiyle geliyor; onaylanıyor, notla yanıtlanıyor ya da tamamlanıyor.",
        shots: ["rv-panel-yeni"],
      },
      {
        title: "Son yeri iki kişi alamaz",
        text: "Fiyat ve boş yer sunucuda, yazma kilidi içinde hesaplanıyor. Çıkış yapılınca misafirin telefonlarındaki oturumlar da kapanıyor. Panelde günlük program, oda hesabı, rapor ve yazdırılabilir QR kartları var.",
        shots: ["rv-tanitim"],
      },
    ],
  },
  {
    slug: "dokum",
    title: "Döküm",
    kind: "Veri analiz aracı",
    year: "2026",
    tone: "nane",
    cover: "dk-pano",
    fill: "dolgu-dokum",
    line: "Excel'e Türkçe soru",
    lead: "Excel ya da CSV dosyanı bırakıp merak ettiğini yazıyorsun, cevap grafiğiyle geliyor. Bir milyon satır bile tarayıcının içinde, milisaniyelerle süzülüyor.",
    tech: ["Next.js", "TypeScript", "DuckDB-WASM", "d3", "Claude API"],
    source: "https://github.com/juuniordeveloper/frontend-portfolyo-projeleri",
    story: [
      {
        title: "Dosya bilgisayardan çıkmıyor",
        text: "Veritabanı motoru tarayıcının içinde, ayrı bir iş parçacığında çalışıyor. Hesap yok, yükleme yok. Türkçe Excel'in virgüllü sayılarını, noktalı tarihlerini ve eski harf kodlamasını kendisi çözüyor.",
        shots: ["dk-pano"],
      },
      {
        title: "Cevabın hesabını da veriyor",
        text: "Soru önce küçük bir plana çevriliyor, plan gerçek sütunlarla karşılaştırılıyor, sonra SQL'e dönüyor. Her kartta grafik, tablo ve çalışan SQL yan yana. Dosyadaki bir yazı sorguya karışamıyor.",
        shots: ["dk-sql", "dk-koyu"],
      },
      {
        title: "Bağlantıyla paylaşılan rapor",
        text: "Raporun cevapları bağlantının içinde taşınıyor, sunucuya hiç gitmiyor. Pano telefonda, klavyeyle ve koyu temada da aynı işi görüyor.",
        shots: ["dk-telefon", "dk-tanitim"],
      },
    ],
  },
  {
    slug: "kahve-ortami",
    title: "Kahve Ortamı",
    kind: "Kafe sipariş sistemi",
    year: "2026",
    tone: "kobalt",
    cover: "kahve-hazirlaniyor",
    fill: "dolgu-kahve-ortami",
    line: "Kuyruğa girmeden kahve",
    lead: "Masadaki QR kodu okutup siparişini veriyorsun. Kahven hazır olunca telefonun çalıyor, titriyor ve ekranı yeşile dönüyor.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Server-Sent Events"],
    story: [
      {
        title: "Menüden bankoya",
        text: "Her masanın kendi imzalı QR kodu var. Sipariş gönderilince numara veriliyor ve ekran, kahvenin hangi aşamada olduğunu canlı gösteriyor.",
        shots: ["kahve-menu", "kahve-sepet", "kahve-hazir"],
      },
      {
        title: "Baristanın tek ekranı",
        text: "Siparişler yeni, hazırlanıyor ve teslim bekliyor diye üç sütunda akıyor. Günün özeti ve en yoğun saat hemen altında, tükenen ürün menüde tek dokunuşla işaretleniyor.",
        shots: ["kahve-panel"],
      },
      {
        title: "Fiyat telefona güvenmiyor",
        text: "Tutar her zaman sunucuda, menüden hesaplanıyor. Masa numarası doğrulanıyor, aynı cihazdan art arda gelen siparişler sınırlanıyor.",
        shots: ["kahve-tanitim"],
      },
    ],
  },
  {
    slug: "cv-olusturucu",
    title: "CV Oluşturucu",
    kind: "Belge editörü",
    year: "2026",
    tone: "erik",
    cover: "cv-kurumsal",
    fill: "dolgu-cv-olusturucu",
    line: "Aynı bilgi, beş ayrı kâğıt",
    lead: "Formu doldurdukça CV gerçek A4 sayfalarda oluşuyor. Şablon değişiyor, bilgiler yerinde kalıyor. Her şey tarayıcıda saklanıyor, PDF tek tıkla iniyor.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "jsPDF"],
    source: "https://github.com/juuniordeveloper/cv-olusturucu",
    story: [
      {
        title: "Önizleme, çıktının kendisi",
        text: "Sayfalar PDF'te nasıl bölünecekse ekranda da öyle bölünüyor. Bir madde ortadan kesilmiyor, başlık kendi metninden ayrılmıyor.",
        shots: ["cv-uygulama"],
      },
      {
        title: "Beş şablon, dört dil",
        text: "Modern, Klasik, Minimal, Kurumsal ve Zaman Çizelgesi arasında veri kaybetmeden geçiliyor. Arayüz, başlıklar ve tarihler Türkçe, İngilizce, İspanyolca ve İtalyanca.",
        shots: ["cv-modern", "cv-klasik", "cv-zaman"],
      },
    ],
  },
  {
    slug: "karayel",
    title: "Karayel",
    kind: "Hikâyeli korku oyunu",
    year: "2026",
    tone: "gece",
    cover: "karayel-fener",
    fill: "dolgu-karayel",
    line: "Yedi gece, tek bir lamba",
    lead: "1985, Kuzgun Adası. Fenerin yeni bekçisi sensin ve lamba yedi gece yanık kalmalı.",
    tech: ["Three.js", "GLSL", "Web Audio", "JavaScript"],
    play: "https://juuniordeveloper.github.io/karayel/",
    source: "https://github.com/juuniordeveloper/karayel",
    story: [
      {
        title: "Hiç hazır dosya yok",
        text: "Oyunda tek bir görsel, model ya da ses dosyası bulunmuyor. Canavarlar, deniz, fırtına ve müzik açılışta kodla üretiliyor.",
        shots: ["karayel-kar", "karayel-son-gece"],
      },
      {
        title: "Altı düşman, altı kural",
        text: "Biri yalnızca bakmadığında yürüyor, biri göremiyor ama her adımını duyuyor. El feneri silah, tuz sığınak, lamba tek güvence.",
        shots: ["karayel-cocuk", "karayel-meltem"],
      },
    ],
  },
  {
    slug: "kor-kalesi",
    title: "Kor Kalesi",
    kind: "3B kule savunma oyunu",
    year: "2026",
    tone: "gece",
    cover: "kor-kule",
    fill: "dolgu-kor-kalesi",
    line: "Yanardağın içinde tek kule",
    lead: "Tek kule, tek can. Lavın üstündeki yollara silahlarını kur, kartlarını seç, dayan.",
    tech: ["Three.js", "JavaScript", "Vite", "Capacitor"],
    play: "https://juuniordeveloper.github.io/tower-defense/",
    source: "https://github.com/juuniordeveloper/tower-defense",
    story: [
      {
        title: "Her oyun baştan",
        text: "Üç bölümde bir kart seçiliyor, 32 kart birbiriyle birleşip oyunu değiştiriyor. On beş silahın her biri üçüncü seviyede iki yola ayrılıyor.",
        shots: ["kor-savas", "kor-ejder"],
      },
      {
        title: "Dengeyi bir bot sınıyor",
        text: "Oyunun kuralları görüntüden ayrı çalışıyor, bu yüzden bir bot oyunu ekransız oynayıp nerede yenildiğini raporluyor. Altı dilde, tarayıcıda ve Android'de açılıyor.",
        shots: ["kor-baslik"],
      },
    ],
  },
];

export const findProject = (slug) => projects.find((project) => project.slug === slug);

/** Sıradaki proje; sonuncudan sonra başa döner. */
export const nextProject = (slug) => {
  const index = projects.findIndex((project) => project.slug === slug);
  return projects[(index + 1) % projects.length];
};

/** Projenin sitede kullanılan bütün ekranları, tekrarsız. */
export const shotsOf = (project) => [...new Set([project.cover, ...project.story.flatMap((part) => part.shots)])];
