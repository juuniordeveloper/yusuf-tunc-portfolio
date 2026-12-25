import Link from "next/link";
import { ViewTransition } from "react";
import Picture, { ratioOf } from "@/components/Picture";
import PlayButton from "@/components/PlayButton";
import { findProject, nextProject, projects } from "@/data/projects";
import { imageUrl } from "@/lib/imageUrl";
import scene from "@/components/Scene.module.css";
import styles from "./page.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const project = findProject((await params).slug);
  const path = `/projeler/${project.slug}`;
  return {
    title: project.title,
    description: project.lead,
    alternates: { canonical: path },
    openGraph: { type: "article", url: path, title: project.title, description: project.lead, images: [imageUrl(project.cover)] },
    twitter: { card: "summary_large_image", title: project.title, description: project.lead, images: [imageUrl(project.cover)] },
  };
}

function Facts({ project }) {
  return (
    <dl className={styles.facts}>
      <div>
        <dt>Tür</dt>
        <dd>{project.kind}</dd>
      </div>
      <div>
        <dt>Teknoloji</dt>
        <dd>{project.tech.join(", ")}</dd>
      </div>
    </dl>
  );
}

/** Dik ekranlar yan yana, geniş ekranlar alt alta durur. */
function Shots({ names, title }) {
  const tall = names.every((name) => ratioOf(name) < 1);
  return (
    <div className={styles.shots} data-tall={tall} style={{ "--count": names.length }}>
      {names.map((name) => (
        <Picture key={name} name={name} alt={`${title} ekranı`} sizes={tall ? "(max-width: 60rem) 60vw, 24rem" : "(max-width: 60rem) 92vw, 92vw"} />
      ))}
    </div>
  );
}

export default async function ProjectPage({ params }) {
  const project = findProject((await params).slug);
  const next = nextProject(project.slug);
  const external = project.live ?? project.source;

  return (
    <main data-tone={project.tone}>
      <header className={styles.head}>
        <ViewTransition name={`title-${project.slug}`} share="title" default="none">
          <h1 className={styles.title}>{project.title}</h1>
        </ViewTransition>
        <div className={styles.intro}>
          <p className={styles.lead}>{project.lead}</p>
          <Facts project={project} />
          <div className={scene.links}>
            {project.play && <PlayButton title={project.title} href={project.play} />}
            {project.live && (
              <a className={scene.main} href={project.live} target="_blank" rel="noopener">
                Siteyi aç
              </a>
            )}
            {project.source && (
              <a className={external === project.source && !project.play ? scene.main : scene.side} href={project.source} target="_blank" rel="noopener">
                Kaynak kodu
              </a>
            )}
          </div>
        </div>
        <div className={styles.cover}>
          <Picture name={project.fill} loading="eager" />
        </div>
      </header>

      {project.story.map((part) => (
        <section key={part.title} className={styles.part}>
          <div className={styles.words}>
            <h2>{part.title}</h2>
            <p>{part.text}</p>
          </div>
          <Shots names={part.shots} title={project.title} />
        </section>
      ))}

      <nav className={styles.next} aria-label="Sıradaki proje" data-tone={next.tone}>
        <Link href={`/projeler/${next.slug}`}>
          <span>Sıradaki proje</span>
          <strong className="display">{next.title}</strong>
        </Link>
        <Link href={`/#${project.slug}`} className={styles.back}>
          Ana sayfaya dön
        </Link>
        <Picture name={next.fill} sizes="(max-width: 60rem) 88vw, 58vw" />
      </nav>
    </main>
  );
}
