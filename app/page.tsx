import Image from "next/image";
import { AsciiW } from "./components/ascii-w";
import { footerW } from "./components/w-looks";
import { HeroIntroduction } from "./components/hero-introduction";
import { IntroOverlay } from "./components/intro-overlay";
import { INTRO_ENABLED } from "./components/intro-state";
import { SiteHeader } from "./components/site-header";
import { ObservatoryProject } from "./components/observatory-project";
import { KaruProject } from "./components/karu-project";
import { ProjectSection } from "./components/project-section";
import { SmallProjects } from "./components/small-projects";
import { SectionLabel } from "./components/section-label";
import { SectionReveal } from "./components/section-reveal";
import { skillGroups } from "./data/skills";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      {INTRO_ENABLED ? <IntroOverlay /> : null}
      <SiteHeader />

      <main id="main-content">
        <section className="hero shell" id="top">
          <HeroIntroduction />
        </section>

        <ProjectSection>
          <SectionLabel number="01" title="Projects" />

          <div className="project-grid">
            <ObservatoryProject />
            <KaruProject />
          </div>

          <SmallProjects />
        </ProjectSection>

        <section className="skills shell section" id="skills">
          <SectionLabel number="02" title="Competencies" />

          <div className="skill-groups">
            {skillGroups.map((group) => (
              <section
                className="skill-group"
                key={group.id}
                aria-labelledby={`skill-group-${group.id}`}
              >
                <h3 id={`skill-group-${group.id}`}>{group.name}</h3>
                <ul className="skills-grid">
                  {group.skills.map((skill) => (
                    <li
                      className="skill-item"
                      key={skill.name}
                      tabIndex={0}
                      aria-label={`${skill.name}: ${skill.label}`}
                    >
                      {skill.icon ? (
                        <Image
                          className={`skill-logo${skill.wide ? " skill-logo-wide" : ""}`}
                          src={skill.icon}
                          alt=""
                          width={skill.wide ? 108 : 62}
                          height={62}
                          unoptimized
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="skill-wordmark" aria-hidden="true">
                          {skill.wordmark}
                        </span>
                      )}
                      <span className="skill-tooltip" aria-hidden="true">
                        {skill.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <section className="about shell section" id="about">
          <SectionLabel number="03" title="About" />
          <div className="about-layout">
            <p>
              I’m studying <span className="text-accent">Computer Science at Aalto University</span>{" "}
              with a <span className="text-accent">minor in Mathematics</span>.
              I started in Information Technology and transferred to Computer
              Science after the first year. Before programming, I spent my teens
              and early twenties acting in{" "}
              <a
                href="https://www.imdb.com/name/nm10563215/"
                target="_blank"
                rel="noreferrer"
              >
                TV and film
              </a>{" "}
              and making my own music.
            </p>

            <p>
              Outside my studies and side projects, I enjoy bouldering, going to the gym, and learning Japanese.
            </p>
            {/*
              <p>
                Before moving into technology, I spent the years from 13 to 23
                making music and acting, producing
                my own songs in FL Studio, but
                eventually wanted to apply that passion of creation and learning to something
                more technical. I’ve always wanted to create things and understand
                how the technology behind everything works, so I figured the next step was
                learning programming. 
              </p>
            */}

          </div>
        </section>
      </main>

      <footer className="site-footer shell">
        <span>© 2026 Wäinö Vänskä</span>
        <div className="footer-end">
          <AsciiW {...footerW.current} interactive={false} />
          <a href="#top">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </footer>

      <SectionReveal />
    </>
  );
}
