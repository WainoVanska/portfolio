import Image from "next/image";
import { smallProjects } from "../data/small-projects";
import { GitHubIcon } from "./icons";

export function SmallProjects() {
  return (
    <div className="small-projects">
      <h2 className="small-projects-label">Smaller projects</h2>

      <ul className="small-project-grid">
        {smallProjects.map((project) => {
          const card = (
            <>
              <div className="project-media" aria-hidden="true">
                <Image
                  className="project-poster small-project-poster"
                  src={project.image}
                  alt=""
                  width={project.width}
                  height={project.height}
                  unoptimized
                />
              </div>
              <div className="project-card-content">
                <div className="project-heading">
                  <h3 id={`${project.id}-title`}>{project.name}</h3>
                  <p className="project-subtitle">{project.subtitle}</p>
                </div>
                {project.href ? (
                  <span
                    className="project-repo"
                    role="img"
                    aria-label="Open GitHub repository"
                    title="Open GitHub repository"
                  >
                    <GitHubIcon />
                    <span className="external-link-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </span>
                ) : null}
              </div>
            </>
          );

          return (
            <li key={project.id}>
              {project.href ? (
                <a
                  className="project-card small-project-card"
                  href={project.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-labelledby={`${project.id}-title`}
                  aria-describedby={`${project.id}-summary`}
                >
                  {card}
                </a>
              ) : (
                <div className="project-card small-project-card project-card-static">
                  {card}
                </div>
              )}
              <p className="small-project-summary" id={`${project.id}-summary`}>
                {project.summary}
              </p>
              <p className="small-project-built">{project.builtWith}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
