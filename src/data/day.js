// Sayfa tek bir gün: her bölümün bir saati, gökyüzü rengi ve havası var.
// sky: bölümün arka plan gradyanı. Bir bölümün son rengi, sonrakinin ilk rengidir.
// ink: o gökyüzünde okunan yazı rengi (dark | light).
// air: [bulut, yıldız, kor, kar] yoğunlukları (0-1), Sky bileşeni çizer.
export const day = [
  { id: "giris", label: "Giriş", hour: 7, ink: "light", air: [0.75, 0, 0, 0], sky: "#1668dc, #3f98f3 45%, #9fd3ff 78%, #ffe1c2" },
  { id: "hakkimda", label: "Hakkımda", hour: 8.5, ink: "dark", air: [0.7, 0, 0, 0], sky: "#ffe1c2, #d5ecff 45%, #b5e1ff" },
  { id: "cv-olusturucu", hour: 10, ink: "dark", air: [0.9, 0, 0, 0], sky: "#b5e1ff, #7ccbff" },
  { id: "adaluna", hour: 12, ink: "dark", air: [0.7, 0, 0, 0], sky: "#7ccbff, #3cc4ec 40%, #35d0cf 75%, #86e0bd" },
  { id: "anit-ustasi", hour: 15, ink: "dark", air: [0.5, 0, 0, 0], sky: "#86e0bd, #ffe37c 22%, #ffcb5f 62%, #ffb65c" },
  { id: "kahve-ortami", hour: 18, ink: "dark", air: [0.45, 0, 0, 0], sky: "#ffb65c, #ff9f63 45%, #ff8080 80%, #f4709a" },
  { id: "kirmizi-buton", hour: 21, ink: "light", air: [0.12, 0.7, 0, 0], sky: "#f4709a, #8a35a3 11%, #44208c 32%, #1f1457" },
  { id: "kor-kalesi", hour: 23.5, ink: "light", air: [0.05, 0.2, 1, 0], sky: "#1f1457, #2c0f33 14%, #3d0d18 50%, #571510" },
  { id: "karayel", hour: 27, ink: "light", air: [0.08, 0.25, 0, 1], sky: "#571510, #0b0d1f 11%, #050a16 55%, #050a16" },
  { id: "iletisim", label: "İletişim", hour: 30, ink: "light", air: [0.25, 0.9, 0, 0], sky: "#050a16, #101d55 30%, #40318c 55%, #b9508e 76%, #ff9a68 91%, #ffc98a" },
];

export const dayById = Object.fromEntries(day.map((moment) => [moment.id, moment]));

/** 13.5 → "13.30", 27 → "03.00" */
export function formatHour(hour) {
  const total = Math.round((hour % 24) * 60);
  const pad = (value) => String(value).padStart(2, "0");
  return `${pad(Math.floor(total / 60) % 24)}.${pad(total % 60)}`;
}
