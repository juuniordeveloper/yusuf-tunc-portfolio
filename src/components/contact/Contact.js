import { profile } from "@/data/profile";
import SocialLinks from "@/components/social/SocialLinks";
import Magnetic from "@/components/ui/Magnetic";
import Marquee from "@/components/ui/Marquee";
import Reveal from "@/components/ui/Reveal";
import CopyEmail from "./CopyEmail";
import styles from "./Contact.module.css";

const CLOSING_WORDS = ["Birlikte bir şey yapalım", "Merhaba de", "Bir fikrin mi var?", "Yaz bana"];

export default function Contact() {
  return (
    <>
      <section id="iletisim" className={styles.section} aria-labelledby="contact-title">
        <div className="container">
          <Reveal className={styles.inner}>
            <h2 id="contact-title" className={styles.title}>
              Bir fikrin mi var?
              <span className={styles.titleLine}>Merhaba de.</span>
            </h2>

            <div className={styles.actions}>
              <Magnetic strength={0.4}>
                <a href={`mailto:${profile.email}`} className={styles.circle}>
                  Yaz
                  <br />
                  bana
                </a>
              </Magnetic>
              <div className={styles.side}>
                <CopyEmail email={profile.email} />
                <SocialLinks />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <div className={styles.closing}>
        <Marquee items={CLOSING_WORDS} tilt={-2} tone="olive" reverse />
      </div>

      <footer className={styles.footer}>
        <div className={`container ${styles.footerInner}`}>
          <span>
            © {profile.copyrightYear} {profile.name}
          </span>
          <a href="#giris" className={styles.toTop}>
            Başa dön ↑
          </a>
        </div>
      </footer>
    </>
  );
}
