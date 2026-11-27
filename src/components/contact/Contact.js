import { profile } from "@/data/profile";
import SocialLinks from "@/components/social/SocialLinks";
import Reveal from "@/components/ui/Reveal";
import styles from "./Contact.module.css";

export default function Contact() {
  return (
    <>
      <section id="iletisim" className={styles.section} aria-labelledby="contact-title">
        <div className="container">
          <Reveal className={styles.panel}>
            <p className={styles.eyebrow}>
              <span className={styles.index}>03</span>İletişim
            </p>
            <h2 id="contact-title" className={styles.title}>
              Aklında bir fikir mi var?
              <span className="gradient-text"> Birlikte yapalım.</span>
            </h2>
            <p className={styles.text}>
              Bir proje, iş birliği ya da sadece merhaba demek için yazabilirsin. Genellikle bir gün içinde dönüyorum.
            </p>
            <a href={`mailto:${profile.email}`} className={styles.mail}>
              {profile.email}
            </a>
            <SocialLinks size="lg" />
          </Reveal>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={`container ${styles.footerInner}`}>
          <span>
            © {profile.copyrightYear} {profile.name}
          </span>
          <span>Next.js ve bolca nokta ile yapıldı.</span>
        </div>
      </footer>
    </>
  );
}
