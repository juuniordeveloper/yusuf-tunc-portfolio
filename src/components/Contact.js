import CopyEmail from "@/components/CopyEmail";
import { NAME } from "@/data/name";
import { profile } from "@/data/profile";
import { realSocials } from "@/lib/structuredData";
import styles from "./Contact.module.css";

const { width, height, glyphs } = NAME.wide;

/** Girişteki isim kapanışta geri gelir; bu kez içinden Diyarbakır'ın gün batımı görünür. */
function ClosingName() {
  return (
    <svg className={styles.name} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <clipPath id="isim">
        {glyphs.map((glyph, index) => (
          <path key={index} d={glyph.d} transform={`translate(0 ${glyph.y})`} />
        ))}
      </clipPath>
      <g clipPath="url(#isim)">
        <image className={styles.sky} href="/img/hid-sehir-1600.webp" x="-200" y="-300" width={width + 400} height={height + 700} preserveAspectRatio="xMidYMid slice" />
      </g>
    </svg>
  );
}

export default function Contact() {
  const [user, domain] = profile.email.split("@");
  return (
    <footer id="iletisim" className={styles.contact} data-tone="sis">
      <h2>Aklında bir iş mi var?</h2>
      <p className={styles.lead}>Birkaç cümleyle anlat, nereden başlayacağımızı konuşalım.</p>
      <div className={styles.mail}>
        <a className="display" href={`mailto:${profile.email}`}>
          {user}
          <wbr />@{domain}
        </a>
        <CopyEmail email={profile.email} />
      </div>
      <div className={styles.end}>
        <p>
          © {profile.copyrightYear} {profile.name}
        </p>
        <ul>
          {realSocials().map((social) => (
            <li key={social.label}>
              <a href={social.href} target="_blank" rel="me noopener">
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <ClosingName />
    </footer>
  );
}
