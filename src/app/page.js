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

// İlk proje girişin devamında; diğerleri, yaptıkları işi gösteren kendi sahnelerinde.
export default function Home() {
  return (
    <>
      <JsonLd />
      <main>
        <Opening lead={profile.lead} projects={projects} />
        <HotelScene project={findProject("ricam-var")} />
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
