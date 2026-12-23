import DaySection from "./DaySection";
import Island from "./Island";
import ElasticName from "./ui/ElasticName";
import Pic from "./ui/Pic";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import styles from "./Hero.module.css";

// x, y: merkezin yüzde konumu, w: genişlik (vw), m: dar ekrandaki aynı değerler.
// depth: yakınlık. Yakındakiler imlece ve kaydırmaya daha çok tepki verir.
const ISLANDS = {
  adaluna: { x: 71, y: 62, w: 39, m: [50, 56, 84], depth: 0.75 },
  karayel: { x: 90, y: 28, w: 17.5, m: [82, 37, 38], depth: 0.4 },
  "kor-kalesi": { x: 48, y: 78, w: 17.5, m: [19, 69.5, 42], depth: 1.05 },
  "anit-ustasi": { x: 64, y: 21, w: 15, m: [47, 35, 30], depth: 0.2 },
  "kahve-ortami": { x: 92, y: 82, w: 17.5, m: [83, 69.5, 40], depth: 1.25 },
  "kirmizi-buton": { x: 36, y: 61, w: 11, m: [51, 73, 24], depth: 0.6 },
  "cv-olusturucu": { x: 51, y: 45, w: 12, m: [14, 41, 30], depth: 0.35 },
};

// Adaların önünden ve arkasından geçen büyük bulutlar
const CLOUDS = [
  { name: "bulut1", x: 4, y: 63, w: 22, m: [8, 45, 60], depth: 0.5, back: true },
  { name: "bulut3", x: 95, y: 52, w: 25, m: [92, 48, 62], depth: 0.7, back: true },
  { name: "bulut2", x: 77, y: 33, w: 19, depth: 0.4, back: true },
  { name: "bulut2", x: 14, y: 104, w: 44, depth: 1.9 },
  { name: "bulut1", x: 58, y: 110, w: 40, depth: 2.3 },
  { name: "bulut3", x: 101, y: 106, w: 38, depth: 2.1 },
];

const place = ({ x, y, w, m = [x, y, w * 2.1], depth }) => ({
  "--x": x,
  "--y": y,
  "--w": w,
  "--mx": m[0],
  "--my": m[1],
  "--mw": m[2],
  "--depth": depth,
});

function Clouds({ back = false }) {
  return CLOUDS.filter((cloud) => Boolean(cloud.back) === back).map((cloud) => (
    <span key={`${cloud.name}-${cloud.x}`} className={`${styles.item} ${styles.cloud}`} style={place(cloud)} aria-hidden="true">
      <Pic name={cloud.name} sizes="(max-width: 48rem) 90vw, 44vw" loading="eager" />
    </span>
  ));
}

/** Giriş: isim gökyüzünde, yedi ada havada. Kaydırdıkça adaların arasından uçulur. */
export default function Hero() {
  return (
    <DaySection id="giris" className={styles.hero} data-track="">
      <div className={styles.back}>
        <Clouds back />
        <ElasticName name={profile.name} className={styles.name} />
      </div>
      <div className={styles.front} data-pin="">
        {projects.map(({ slug, title, kind }) => (
          <Island
            key={slug}
            as="a"
            slug={slug}
            slot="hero"
            depth={ISLANDS[slug].depth}
            href={`#${slug}`}
            className={`${styles.item} ${styles.link}`}
            style={place(ISLANDS[slug])}
            aria-label={`${title}, ${kind}`}
            priority
            sizes={`(max-width: 48rem) ${Math.round(ISLANDS[slug].m[2] * 1.5)}vw, ${Math.round(ISLANDS[slug].w * 1.5)}vw`}
          >
            <span className={styles.tag} aria-hidden="true">
              {title}
            </span>
          </Island>
        ))}
        <Clouds />
        <div className={styles.lead}>
          <p>{profile.lead}</p>
          <a className={styles.go} href="#hakkimda">
            Günü başlat
          </a>
        </div>
      </div>
    </DaySection>
  );
}
