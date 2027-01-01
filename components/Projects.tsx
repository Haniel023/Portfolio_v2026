import Image from "next/image";
import { ArrowUpRight, Github } from "lucide-react";
import type { Project } from "@/lib/content";
import CrayonText from "./CrayonText";
import Drawing from "./Drawing";
import { ACCENTS, EXTRAS, SCREENSHOT_MARKS, projectDrawing } from "./doodles";

export default function Projects({ projects }: { projects: Project[] }) {
  return (
    <section id="projects" className="spread rail-right">
      <CrayonText parts={[{ text: "Things I’ve" }, { text: "built", mark: "var(--crayon-yellow)" }]} />
      <div className="projects">
        {projects.map((project, i) => (
          <article
            key={project.title}
            className="project"
            style={{ ["--c" as string]: ACCENTS[project.accent] ?? ACCENTS.violet }}
          >
            {project.image ? (
              <div className="sheet tape project-art project-shot">
                <Image
                  src={project.image.url}
                  alt={`Screenshot of ${project.title}`}
                  width={project.image.width}
                  height={project.image.height}
                  sizes="(max-width: 800px) 85vw, 50vw"
                />
                {/* Crayon marks around the edges; they suit any screenshot */}
                <Drawing strokes={i % 2 ? EXTRAS.sun : EXTRAS.star} className="shot-sticker" />
                <Drawing strokes={SCREENSHOT_MARKS[i % SCREENSHOT_MARKS.length]} className="shot-marks" />
              </div>
            ) : (
              <div className="sheet tape project-art">
                <Drawing strokes={projectDrawing(project.title)} viewBox="0 0 300 220" seconds={3} />
                <div className="grain" />
              </div>
            )}

            <div>
              <CrayonText as="h3" parts={[{ text: project.title }]} />
              <p className="project-text">{project.description}</p>
              <ul className="project-tags" aria-label="Built with">
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <div className="project-links">
                {project.live && (
                  <a href={project.live} target="_blank" rel="noopener noreferrer" className="btn btn-ink">
                    Live site <ArrowUpRight aria-hidden="true" />
                  </a>
                )}
                {project.github && (
                  <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn">
                    Code <Github aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
