import DaySection from "./DaySection";
import Constellation from "./Constellation";
import CopyEmail from "./CopyEmail";
import Pic from "./ui/Pic";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { realSocials } from "@/lib/structuredData";
import styles from "./Contact.module.css";

// Gün biterken bütün adalar ufukta: x yüzde, y son ekranın yüzdesi, w genişlik (vw), m dar ekranda
const HORIZON = {
  "cv-olusturucu": { x: 7, y: 57, w: 9.5, m: [13, 60, 22] },
  "anit-ustasi": { x: 21.5, y: 66, w: 9, m: [38, 63, 18] },
  adaluna: { x: 36, y: 75, w: 11, m: [18, 74, 30] },
  karayel: { x: 50, y: 64, w: 7.5, m: [64, 60, 19] },
  "kahve-ortami": { x: 64, y: 75, w: 8.5, m: [51, 73, 19] },
  "kirmizi-buton": { x: 78.5, y: 66, w: 9, m: [88, 64, 20] },
  "kor-kalesi": { x: 93, y: 57, w: 10, m: [83, 75, 25] },
};

const CLOUDS = [
  { name: "bulut1-safak", x: 9, y: 88, w: 34, speed: 0.7 },
  { name: "bulut3-safak", x: 91, y: 87, w: 36, speed: 0.9 },
  { name: "bulut2-safak", x: 30, y: 101, w: 40, speed: 1.6 },
  { name: "bulut1-safak", x: 72, y: 102, w: 42, speed: 1.9 },
];

const place = ({ x, y, w, m = [x, y, w * 2] }) => ({ "--x": x, "--y": y, "--w": w, "--mx": m[0], "--my": m[1], "--mw": m[2] });

export default function Contact() {
  return (
    <DaySection id="iletisim" className={styles.contact} data-track="">
      <span className={styles.rays} aria-hidden="true" />
      <span className={styles.sun} aria-hidden="true" />
      <Constellation text="YT" />
      {projects.map(({ slug }, index) => (
        <span key={slug} className={styles.far} style={{ ...place(HORIZON[slug]), "--lag": (index % 4) + 1, "--i": index }} aria-hidden="true">
          <Pic name={`ada-${slug}`} sizes="(max-width: 48rem) 45vw, 17vw" />
        </span>
      ))}
      {CLOUDS.map((cloud) => (
        <span key={`${cloud.name}-${cloud.x}`} className={styles.cloud} style={{ ...place(cloud), "--speed": cloud.speed }} aria-hidden="true">
          <Pic name={cloud.name} sizes="(max-width: 48rem) 80vw, 42vw" />
        </span>
      ))}

      <div className={styles.inner}>
        <h2 className={styles.title}>Gün bitti. Yenisini birlikte başlatalım.</h2>
        <p className={styles.text}>Bir proje, bir fikir ya da sadece selam. Hepsine yer var.</p>
        <div className={styles.mail}>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <CopyEmail email={profile.email} />
        </div>
      </div>
      <footer className={styles.footer} data-ink="dark">
        <span>
          © {profile.copyrightYear} {profile.name}
        </span>
        {realSocials().map((social) => (
          <a key={social.href} href={social.href} target="_blank" rel="me noopener">
            {social.label}
          </a>
        ))}
        <a href="#giris">Sabaha dön</a>
      </footer>
    </DaySection>
  );
}
