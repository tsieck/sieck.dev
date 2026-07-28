import { useEffect, useState, type KeyboardEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Github,
  Moon,
  Sun,
} from "lucide-react";
import {
  navItems,
  projects,
  type Project,
} from "./content";

type Theme = "dark" | "light";

const emailAddress = "travis@sieck.dev";
const emailHref = `mailto:${emailAddress}`;

const rainpaneDemos = [
  {
    id: "overview",
    label: "Full desktop",
    title: "Atmosphere across the workspace",
    caption:
      "Rainpane's demo window and weather modes running across a complete desktop scene.",
    src: "/media/rainpane-overview.mp4",
    poster: "/media/rainpane-overview-poster.png",
  },
  {
    id: "focus",
    label: "Focus clarity",
    title: "Weather around the active window",
    caption:
      "The active GitHub window stays clear while rain, fog, and glass remain present elsewhere.",
    src: "/media/rainpane-focus.mp4",
    poster: "/media/rainpane-focus-poster.png",
  },
] as const;

function getInitialTheme(): Theme {
  const stored = window.localStorage.getItem("sieck-theme");
  if (stored === "dark" || stored === "light") return stored;
  return "light";
}

function useRevealOnScroll() {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.setAttribute("data-visible", "true"));
      return;
    }

    document.documentElement.classList.add("reveal-enabled");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-visible", "true");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8%", threshold: 0.12 },
    );

    elements.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("reveal-enabled");
    };
  }, []);
}

function Header({
  theme,
  onToggleTheme,
}: {
  theme: Theme;
  onToggleTheme: () => void;
}) {
  const isDark = theme === "dark";

  return (
    <header className="site-header">
      <nav className="header-inner" aria-label="Main navigation">
        <a className="brand" href="#top" aria-label="Travis Sieck, back to top">
          <span className="brand-name">Travis Sieck</span>
          <span className="brand-domain">sieck.dev</span>
        </a>

        <div className="header-menu">
          <div className="nav-links">
            {navItems.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="icon-button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
              title={`Switch to ${isDark ? "light" : "dark"} theme`}
            >
              {isDark ? (
                <Sun size={17} strokeWidth={1.6} aria-hidden="true" />
              ) : (
                <Moon size={17} strokeWidth={1.6} aria-hidden="true" />
              )}
            </button>
            <a className="header-contact" href={emailHref}>
              <span>Say hello</span>
              <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
            </a>
          </div>
        </div>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero-inner">
        <div className="hero-copy" data-reveal>
          <p className="hero-kicker">Software / Ambient interfaces / Systems</p>
          <h1>Travis Sieck</h1>
          <p className="hero-statement">Calm software for real work.</p>
          <p className="hero-summary">
            A decade in manufacturing operations, now applied to focused tools
            and humane interfaces.
          </p>
          <div className="hero-actions" aria-label="Primary actions">
            <a className="cta-button cta-button-primary" href="#rainpane">
              Explore Rainpane
              <ArrowDown size={16} strokeWidth={1.8} aria-hidden="true" />
            </a>
            <a className="cta-button cta-button-secondary" href="#projects">
              See all work
              <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="hero-collage" aria-label="Selected project previews" data-reveal>
          <a
            className="collage-item collage-rainpane"
            href="#rainpane"
            aria-label="Explore Rainpane"
          >
            <img
              src="/media/rainpane-overview-poster.png"
              width="1200"
              height="593"
              alt="Rainpane rendering weather across a London desktop."
              fetchPriority="high"
            />
            <span>Rainpane</span>
          </a>
          <a
            className="collage-item collage-alicante"
            href="https://tsieck.github.io/Alicante-Archive/"
            target="_blank"
            rel="noreferrer"
            aria-label="Open Alicante Archive"
          >
            <img
              src="/media/alicante-project.jpg"
              width="1440"
              height="900"
              alt="Alicante Archive homepage."
            />
            <span>Alicante Archive</span>
          </a>
          <a
            className="collage-item collage-prime"
            href="https://tsieck.github.io/Prime-Bloom/"
            target="_blank"
            rel="noreferrer"
            aria-label="Open Prime Bloom"
          >
            <img
              src="/media/prime-bloom-project.jpg"
              width="1440"
              height="900"
              alt="Prime Bloom opening screen."
            />
            <span>Prime Bloom</span>
          </a>
        </div>
      </div>
    </section>
  );
}

function ProjectLinks({ project }: { project: Project }) {
  return (
    <div className="project-actions">
      {project.detailUrl ? (
        <a className="inline-link" href={project.detailUrl}>
          View case study
          <ArrowRight size={15} strokeWidth={1.7} aria-hidden="true" />
        </a>
      ) : null}
      {project.siteUrl ? (
        <a
          className="inline-link"
          href={project.siteUrl}
          target="_blank"
          rel="noreferrer"
        >
          Visit site
          <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
        </a>
      ) : null}
      <a
        className="inline-link inline-link-muted"
        href={project.repoUrl}
        target="_blank"
        rel="noreferrer"
      >
        <Github size={15} strokeWidth={1.7} aria-hidden="true" />
        Source
      </a>
    </div>
  );
}

function ProjectShowcase() {
  const [activeProjectNumber, setActiveProjectNumber] = useState(projects[0].number);
  const activeProject =
    projects.find((project) => project.number === activeProjectNumber) ?? projects[0];
  const destination =
    activeProject.detailUrl ?? activeProject.siteUrl ?? activeProject.repoUrl;
  const isExternal = !activeProject.detailUrl;

  return (
    <section id="projects" className="section work-section">
      <header className="section-intro" data-reveal>
        <p className="section-label">Selected work</p>
        <h2>Made to be used.</h2>
        <p>Open a project, try it, or inspect the source.</p>
      </header>

      <div className="work-gallery" data-reveal>
        <a
          key={activeProject.number}
          className="work-preview"
          href={destination}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noreferrer" : undefined}
          aria-label={`${isExternal ? "Open" : "Explore"} ${activeProject.name}`}
        >
          <img
            src={activeProject.image}
            width={activeProject.imageWidth}
            height={activeProject.imageHeight}
            alt={activeProject.imageAlt}
          />
          <span className="work-preview-action">
            {isExternal ? "Open project" : "Explore project"}
            {isExternal ? (
              <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
            ) : (
              <ArrowRight size={16} strokeWidth={1.7} aria-hidden="true" />
            )}
          </span>
        </a>

        <div className="project-index" aria-label="Project selection">
          {projects.map((project) => {
            const isActive = activeProject.number === project.number;

            return (
              <article
                className="project-index-item"
                data-active={isActive}
                key={project.number}
              >
                <button
                  type="button"
                  className="project-selector"
                  aria-expanded={isActive}
                  onClick={() => setActiveProjectNumber(project.number)}
                  onFocus={() => setActiveProjectNumber(project.number)}
                  onPointerEnter={() => setActiveProjectNumber(project.number)}
                >
                  <span className="project-number">{project.number}</span>
                  <span>
                    <strong>{project.name}</strong>
                    <small>{project.category}</small>
                  </span>
                  <ArrowRight
                    size={17}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </button>

                {isActive ? (
                  <div className="project-index-detail">
                    <p>{project.description}</p>
                    <div className="project-meta">
                      <span>{project.status}</span>
                      <span>{project.year}</span>
                    </div>
                    <ProjectLinks project={project} />
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function RainpaneFeature() {
  const [activeDemoId, setActiveDemoId] = useState<
    (typeof rainpaneDemos)[number]["id"]
  >("overview");
  const activeDemo =
    rainpaneDemos.find((demo) => demo.id === activeDemoId) ?? rainpaneDemos[0];

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex =
      (currentIndex + direction + rainpaneDemos.length) % rainpaneDemos.length;
    setActiveDemoId(rainpaneDemos[nextIndex].id);

    const tabs = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
      '[role="tab"]',
    );
    tabs?.[nextIndex]?.focus();
  };

  return (
    <section id="rainpane" className="rainpane-section">
      <div className="section rainpane-inner">
        <header className="rainpane-intro" data-reveal>
          <div>
            <p className="section-label">Project 01 / Rainpane</p>
            <h2>See Rainpane in motion.</h2>
          </div>
          <div className="rainpane-story">
            <p>
              Choose a demo, then try the alpha build. The active window stays clear
              while rain, fog, and glass remain present everywhere else.
            </p>
            <div className="project-actions">
              <a
                className="inline-link"
                href="https://github.com/tsieck/rainpane/releases"
                target="_blank"
                rel="noreferrer"
              >
                Download alpha
                <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
              </a>
              <a
                className="inline-link inline-link-muted"
                href="https://github.com/tsieck/rainpane"
                target="_blank"
                rel="noreferrer"
              >
                <Github size={15} strokeWidth={1.7} aria-hidden="true" />
                Source
              </a>
            </div>
          </div>
        </header>

        <figure className="demo-player" data-reveal>
          <div className="demo-toolbar">
            <div className="demo-tabs" role="tablist" aria-label="Rainpane demos">
              {rainpaneDemos.map((demo, index) => (
                <button
                  id={`demo-tab-${demo.id}`}
                  key={demo.id}
                  type="button"
                  role="tab"
                  aria-controls={`demo-panel-${demo.id}`}
                  aria-selected={activeDemo.id === demo.id}
                  tabIndex={activeDemo.id === demo.id ? 0 : -1}
                  onClick={() => setActiveDemoId(demo.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                >
                  {demo.label}
                </button>
              ))}
            </div>
            <span>{activeDemo.title}</span>
          </div>

          <div
            id={`demo-panel-${activeDemo.id}`}
            role="tabpanel"
            aria-labelledby={`demo-tab-${activeDemo.id}`}
            className="demo-panel"
          >
            <video
              key={activeDemo.src}
              controls
              muted
              playsInline
              preload="none"
              poster={activeDemo.poster}
              aria-label={activeDemo.title}
            >
              <source src={activeDemo.src} type="video/mp4" />
            </video>
          </div>
          <figcaption>{activeDemo.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="section about-section">
      <div className="about-brief" data-reveal>
        <div>
          <p className="section-label">About</p>
          <h2>Built from the workflow out.</h2>
        </div>
        <div className="about-copy">
          <p>
            Before software, I spent a decade in manufacturing operations: resolving
            handoffs, tracing constraints, and building systems that had to work for
            real people under real pressure.
          </p>
          <p>
            That experience still shapes every product here. Start with the actual
            workflow, remove what people should not have to manage, and ship something
            useful.
          </p>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer id="contact" className="site-footer">
      <div className="footer-inner">
        <div className="footer-main" data-reveal>
          <p className="section-label">Start a conversation</p>
          <h2>Let&apos;s make something useful.</h2>
          <a className="footer-email" href={emailHref}>
            <span>{emailAddress}</span>
            <ArrowUpRight size={34} strokeWidth={1.3} aria-hidden="true" />
          </a>
        </div>

        <div className="footer-bottom">
          <p>Travis Sieck / Colorado</p>
          <div>
            <a
              href="https://github.com/tsieck"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
            <a href="#top">Back to top</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  useRevealOnScroll();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem("sieck-theme", theme);
  }, [theme]);

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header
        theme={theme}
        onToggleTheme={() =>
          setTheme((value) => (value === "dark" ? "light" : "dark"))
        }
      />
      <main id="main">
        <Hero />
        <ProjectShowcase />
        <RainpaneFeature />
        <About />
      </main>
      <Footer />
    </div>
  );
}
