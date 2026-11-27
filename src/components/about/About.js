import { profile } from "@/data/profile";
import { journey, skillGroups, stats } from "@/data/about";
import Reveal from "@/components/ui/Reveal";
import styles from "./About.module.css";

export default function About() {
  return (
    <section id="hakkimda" className={styles.section} aria-label="Hakkımda">
      <div className="container">
        <div className={styles.bento}>
          <Reveal className={`${styles.card} ${styles.intro}`}>
            <p className={styles.lead}>
              Ben <strong>{profile.name}</strong>, {profile.location}&apos;den bir {profile.role.toLowerCase()}.
              Fikirleri <em>dokunulabilir</em> deneyimlere dönüştürmeyi seviyorum: bir 3B bulmaca, sakin bir mobil oyun
              ya da gerçekten işe yarayan bir CV aracı.
            </p>
            <p className={styles.body}>
              Bir projede en çok önemsediğim şey ayrıntılar: akıcı bir geçiş, doğru bir boşluk, klavyeyle de çalışan bir
              buton. Oyun mantığını görüntüden ayırıp test etmeyi, veriyi doğrulamayı ve kodu bir sonraki kişi için
              okunur bırakmayı alışkanlık edindim.
            </p>
          </Reveal>

          <Reveal className={`${styles.card} ${styles.stats}`} delay={0.1}>
            {stats.map(({ value, label }) => (
              <div key={label} className={styles.stat}>
                <span className={styles.statValue}>{value}</span>
                <span className={styles.statLabel}>{label}</span>
              </div>
            ))}
          </Reveal>

          <Reveal className={`${styles.card} ${styles.skills}`} delay={0.15}>
            <h3 className={styles.cardTitle}>Kullandığım teknolojiler</h3>
            {skillGroups.map(({ title, items }) => (
              <div key={title} className={styles.skillGroup}>
                <p className={styles.skillGroupTitle}>{title}</p>
                <ul className={styles.chips}>
                  {items.map((skill) => (
                    <li key={skill} className={styles.chip}>
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Reveal>

          <Reveal className={`${styles.card} ${styles.journey}`} delay={0.2}>
            <h3 className={styles.cardTitle}>Yolculuğum</h3>
            <ol className={styles.timeline}>
              {journey.map(({ step, title, text }) => (
                <li key={step} className={styles.timelineItem}>
                  <span className={styles.timelineStep}>{step}</span>
                  <div>
                    <p className={styles.timelineTitle}>{title}</p>
                    <p className={styles.timelineText}>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
