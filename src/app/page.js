import About from "@/components/About";
import Contact from "@/components/Contact";
import Hero from "@/components/Hero";
import JsonLd from "@/components/JsonLd";
import CoffeeRoom from "@/components/rooms/CoffeeRoom";
import DataRoom from "@/components/rooms/DataRoom";
import GalleryRoom from "@/components/rooms/GalleryRoom";
import GamesRoom from "@/components/rooms/GamesRoom";
import HotelRoom from "@/components/rooms/HotelRoom";
import PaperRoom from "@/components/rooms/PaperRoom";
import { profile } from "@/data/profile";
import { findProject, projects } from "@/data/projects";

// Her projenin bölümü, projenin yaptığı işi gösteren kendi hareketini taşır.
const ROOMS = [
  [GalleryRoom, "halil-ibrahim-demir"],
  [HotelRoom, "ricam-var"],
  [DataRoom, "dokum"],
  [CoffeeRoom, "kahve-ortami"],
  [PaperRoom, "cv-olusturucu"],
];
const toneBefore = (index) => (index === 0 ? "sis" : findProject(ROOMS[index - 1][1]).tone);
const GAMES = ["karayel", "kor-kalesi"].map(findProject);

export default function Home() {
  return (
    <>
      <JsonLd />
      <main>
        <Hero lead={profile.lead} projects={projects} />
        {ROOMS.map(([RoomOf, slug], index) => (
          <RoomOf key={slug} project={findProject(slug)} under={toneBefore(index)} />
        ))}
        <GamesRoom projects={GAMES} under={toneBefore(ROOMS.length)} />
        <About />
      </main>
      <Contact />
    </>
  );
}
