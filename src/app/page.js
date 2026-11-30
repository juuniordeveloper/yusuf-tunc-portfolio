import Navbar from "@/components/nav/Navbar";
import Hero from "@/components/hero/Hero";
import About from "@/components/about/About";
import Projects from "@/components/projects/Projects";
import Contact from "@/components/contact/Contact";
import JsonLd from "@/components/seo/JsonLd";
import AnimatedBackground from "@/components/background/AnimatedBackground";
import Marquee from "@/components/ui/Marquee";
import { skillGroups } from "@/data/about";
import styles from "./page.module.css";

const SKILLS = skillGroups.flatMap((group) => group.items);
const MOOD = ["Oyunlar", "Araçlar", "Animasyonlar", "Detaylar", "Noktalar", "Merak"];

export default function Home() {
  return (
    <>
      <JsonLd />
      <AnimatedBackground />
      <Navbar />
      <main>
        <Hero />
        {/* Birbirini çaprazlayan iki kayan şerit */}
        <div className={styles.crossed}>
          <Marquee items={SKILLS} tilt={-3} tone="purple" />
          <div className={styles.under}>
            <Marquee items={MOOD} tilt={3} tone="dark" reverse />
          </div>
        </div>
        <About />
        <Projects />
        <Contact />
      </main>
    </>
  );
}
