import About from "@/components/About";
import Contact from "@/components/Contact";
import JsonLd from "@/components/JsonLd";
import Opening from "@/components/Opening";
import CoffeeScene from "@/components/scenes/CoffeeScene";
import DataScene from "@/components/scenes/DataScene";
import GamesScene from "@/components/scenes/GamesScene";
import HotelScene from "@/components/scenes/HotelScene";
import PaperScene from "@/components/scenes/PaperScene";
import { profile } from "@/data/profile";
import { findProject, projects } from "@/data/projects";

// İsmin içinden geçişin kaç ekran boyu kaydırma sürdüğü. İlk sahne bu süre boyunca harflerin arkasında bekler.
const PASSAGE = 1.4;

// Her proje, yaptığı işi gösteren kendi sahnesinde.
export default function Home() {
  return (
    <>
      <JsonLd />
      <main>
        <Opening lead={profile.lead} projects={projects} run={PASSAGE} />
        <HotelScene project={findProject("ricam-var")} lead={PASSAGE} />
        <DataScene project={findProject("dokum")} />
        <CoffeeScene project={findProject("kahve-ortami")} />
        <PaperScene project={findProject("cv-olusturucu")} />
        <GamesScene projects={["karayel", "kor-kalesi"].map(findProject)} />
        <About />
      </main>
      <Contact />
    </>
  );
}
