import JsonLd from "@/components/JsonLd";
import Sky from "@/components/Sky";
import World from "@/components/World";
import ScrollMotion from "@/components/ScrollMotion";
import DayBar from "@/components/DayBar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Scene from "@/components/Scene";
import Contact from "@/components/Contact";
import { projects } from "@/data/projects";

export default function Home() {
  return (
    <>
      <JsonLd />
      <DayBar />
      <Sky />
      <World />
      <ScrollMotion />
      <main>
        <Hero />
        <About />
        {projects.map((project, index) => (
          <Scene key={project.slug} project={project} flip={index % 2 === 1} />
        ))}
        <Contact />
      </main>
    </>
  );
}
