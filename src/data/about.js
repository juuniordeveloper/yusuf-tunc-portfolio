// Hakkımda bölümünün içeriği.
export const aboutParagraphs = [
  "JavaScript'i küçük alıştırmalarla öğrenmeye başladım; şimdi tarayıcıda çalışan oyunlar ve günlük işe yarayan araçlar yapıyorum. Three.js ile 3B bir tarihi yapı bulmacası, Phaser ile sakin bir mobil oyun ve Next.js ile bir CV oluşturucu geliştirdim.",
  "Bir projede en çok ayrıntılarla uğraşmayı seviyorum: akıcı bir geçiş, doğru bir boşluk, klavyeyle de çalışan bir buton. Oyun mantığını görüntüden ayırıp test etmeyi ve kodu bir sonraki kişi için okunur bırakmayı önemsiyorum.",
];

// Renkli çıkartma kartları: sayı ekrana girince 0'dan bu değere sayar.
// tone: kartın rengi (olive | purple | petrol), tilt: kartın eğimi (derece)
export const stats = [
  { value: 3, label: "tamamlanan proje", tone: "olive", tilt: -4 },
  { value: 41, label: "3B modellenmiş tarihi yapı", tone: "purple", tilt: 3 },
  { value: 4, label: "dilde arayüz", tone: "petrol", tilt: -2 },
];

export const journey = [
  { title: "Temeller", text: "JavaScript derslerine küçük alıştırmalarla başladım." },
  { title: "Oyunlar", text: "Three.js ve Phaser ile tarayıcıda çalışan oyunlar yaptım." },
  { title: "Uygulamalar", text: "Next.js ve React ile gerçek bir ürün gibi kullanılan araçlar geliştirdim." },
];

// Kullandığım teknolojiler: sitede etiket olarak gösterilir, yapılandırılmış veride gruplu kullanılır.
export const skillGroups = [
  { title: "Diller", items: ["JavaScript", "HTML", "CSS"] },
  { title: "Framework & Kütüphane", items: ["React", "Next.js", "Three.js", "Phaser", "Motion"] },
  { title: "Araçlar", items: ["Vite", "Git", "Tailwind CSS"] },
];
