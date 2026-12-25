import CopyEmail from "@/components/CopyEmail";
import { profile } from "@/data/profile";
import { realSocials } from "@/lib/structuredData";
import styles from "./Contact.module.css";

export default function Contact() {
  const [user, domain] = profile.email.split("@");
  return (
    <footer id="iletisim" className={styles.contact} data-tone="petrol">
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
    </footer>
  );
}
