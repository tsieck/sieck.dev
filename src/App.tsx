import { useEffect, useRef, useState } from "react";
import {
  ArrowTopRightIcon,
  Cross1Icon,
  GitHubLogoIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  SunIcon,
  EyeOpenIcon,
  EyeNoneIcon,
  ArrowLeftIcon,
} from "@radix-ui/react-icons";
import Instrument from "./components/Instrument";
import Scene, { RainIcon, FogIcon, type Weather } from "./components/Scene";
import { projects, type Project } from "./content";

type FileId = "rainpane" | "alicante" | "prime" | "about" | "work";
const fileIds: FileId[] = ["rainpane", "alicante", "prime"];
const getFile = (): FileId | null => {
  const id = window.location.hash.slice(1);
  return [...fileIds, "about", "work"].includes(id as FileId)
    ? (id as FileId)
    : null;
};

function ProjectIndex() {
  return (
    <>
      <p className="file-eyebrow">Software & small experiments</p>
      <h2 id="file-title">A few things I’ve made.</h2>
      <p className="file-deck">Different curiosities. Same pair of hands.</p>
      <div className="project-index-list">
        {projects.map((project, i) => (
          <a
            key={project.name}
            className="project-entry"
            href={`#${fileIds[i]}`}
            aria-label={`Open ${project.name} project`}
          >
            <img src={project.image} width="132" height="88" alt="" />
            <span className="project-entry-copy">
              <span className="project-number">
                {project.number} / {project.year}
              </span>
              <span className="project-name">{project.name}</span>
              <span className="project-summary">
                {
                  [
                    "Weather for your desktop",
                    "A town, remembered",
                    "Prime numbers making music",
                  ][i]
                }
              </span>
            </span>
            <ArrowTopRightIcon className="project-entry-arrow" />
          </a>
        ))}
      </div>
    </>
  );
}

function RainpaneDemos() {
  const [demo, setDemo] = useState("overview");
  return (
    <div className="rainpane-demos">
      <div
        className="demo-tabs flex gap-2"
        role="group"
        aria-label="Rainpane demo selection"
      >
        <button
          type="button"
          aria-pressed={demo === "overview"}
          onClick={() => setDemo("overview")}
        >
          Full desktop
        </button>
        <button
          type="button"
          aria-pressed={demo === "focus"}
          onClick={() => setDemo("focus")}
        >
          Focus clarity
        </button>
      </div>
      <video
        key={demo}
        controls
        playsInline
        preload="metadata"
        poster={`/media/rainpane-${demo}-poster.png`}
        aria-label={
          demo === "overview"
            ? "Rainpane full desktop demonstration"
            : "Rainpane focus clarity demonstration"
        }
      >
        <source src={`/media/rainpane-${demo}.mp4`} type="video/mp4" />
        Your browser does not support embedded video.
      </video>
      <p className="media-caption">
        {demo === "overview"
          ? "Weather across the workspace. The active window stays clear."
          : "Rain and fog around the work, with room to focus."}
      </p>
    </div>
  );
}

function ProjectFile({ project, index }: { project: Project; index: number }) {
  return (
    <>
      <p className="file-eyebrow">
        Project {project.number} / {project.year}
      </p>
      <h2 id="file-title">{project.name}</h2>
      <p className="file-deck">
        {
          [
            "A little weather for the world inside your screen.",
            "Some places disappear. Their stories don’t have to.",
            "What do prime numbers sound like?",
          ][index]
        }
      </p>
      {index === 0 ? (
        <RainpaneDemos />
      ) : (
        <img
          className="file-preview"
          src={project.image}
          alt={project.imageAlt}
          width={project.imageWidth}
          height={project.imageHeight}
        />
      )}
      <p className="file-description">{project.description}</p>
      <div className="file-metadata">
        <span>{project.category}</span>
        <span>{project.status}</span>
      </div>
      <div className="file-links flex flex-wrap items-center gap-4">
        <a
          className="ink-button"
          href={
            index === 0
              ? "https://github.com/tsieck/rainpane/releases"
              : project.siteUrl
          }
          target="_blank"
          rel="noreferrer"
        >
          {index === 0
            ? "Download the alpha"
            : index === 1
              ? "Explore the archive"
              : "Play Prime Bloom"}
          <ArrowTopRightIcon />
        </a>
        <a
          className="text-link"
          href={project.repoUrl}
          target="_blank"
          rel="noreferrer"
        >
          <GitHubLogoIcon />
          Read the source
          <ArrowTopRightIcon />
        </a>
      </div>
    </>
  );
}

function AboutFile() {
  return (
    <>
      <p className="file-eyebrow">One person, several interests</p>
      <h2 id="file-title">Hi, I’m Travis.</h2>
      <p className="file-deck">
        I make things that are useful, curious, or pleasantly unnecessary.
      </p>
      <div className="about-body">
        <p>
          Before software, I spent a decade in manufacturing operations:
          resolving handoffs, tracing constraints, and building systems that had
          to work for real people under real pressure.
        </p>
        <p>
          That instinct followed me here. Sometimes it becomes a practical tool.
          Sometimes it becomes rain on a desktop, an archive of a lost Colorado
          mining camp, or prime numbers making music.
        </p>
        <p>
          This is a little space for all of it. You’re welcome to stay a while.
        </p>
      </div>
      <div className="file-links flex flex-wrap items-center gap-4">
        <a className="ink-button" href="mailto:travis@sieck.dev">
          Say hello
          <ArrowTopRightIcon />
        </a>
        <a
          className="text-link"
          href="https://github.com/tsieck"
          target="_blank"
          rel="noreferrer"
        >
          <GitHubLogoIcon />
          GitHub
          <ArrowTopRightIcon />
        </a>
      </div>
    </>
  );
}

function FileDialog({
  file,
  onClose,
}: {
  file: FileId | null;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (!node || !file) return;
    const previousOverflow = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      node.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [file]);
  const index = file ? fileIds.indexOf(file) : -1;
  return (
    <dialog
      ref={dialog}
      className="project-dialog"
      aria-labelledby="file-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="file-sheet">
        <div className="file-topbar">
          {index >= 0 ? (
            <a className="back-link" href="#work">
              <ArrowLeftIcon /> All projects
            </a>
          ) : (
            <span>sieck.dev</span>
          )}
          <button
            type="button"
            className="close-file flex items-center gap-2"
            onClick={onClose}
            autoFocus
          >
            <span>Close</span>
            <Cross1Icon />
          </button>
        </div>
        {file === "work" ? (
          <ProjectIndex />
        ) : file === "about" ? (
          <AboutFile />
        ) : index >= 0 ? (
          <ProjectFile key={file} project={projects[index]} index={index} />
        ) : null}
        <div className="file-end">
          Travis Sieck <span>Made with curiosity, in Colorado.</span>
        </div>
      </div>
    </dialog>
  );
}

export default function App() {
  const [weather, setWeather] = useState<Weather>("clear");
  const [file, setFile] = useState<FileId | null>(getFile);
  const [night, setNight] = useState(() => {
    try {
      return (
        (localStorage.getItem("sieck-scene-period") ??
          localStorage.getItem("sieck-station-period")) === "night"
      );
    } catch {
      return false;
    }
  });
  const [still, setStill] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [immersed, setImmersed] = useState(false);
  const hideButton = useRef<HTMLButtonElement>(null);
  const restoreButton = useRef<HTMLButtonElement>(null);
  const restoreInterface = () => {
    setImmersed(false);
    requestAnimationFrame(() => hideButton.current?.focus());
  };
  useEffect(() => {
    try {
      localStorage.setItem("sieck-scene-period", night ? "night" : "day");
    } catch {
      /* Scene controls also work without browser storage. */
    }
    document.documentElement.style.colorScheme = night ? "dark" : "light";
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", night ? "#101821" : "#34414a");
  }, [night]);
  useEffect(() => {
    const hash = () => setFile(getFile());
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setStill(preference.matches);
    window.addEventListener("hashchange", hash);
    preference.addEventListener("change", motion);
    return () => {
      window.removeEventListener("hashchange", hash);
      preference.removeEventListener("change", motion);
    };
  }, []);
  useEffect(() => {
    if (!immersed) return;
    restoreButton.current?.focus();
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") restoreInterface();
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [immersed]);
  const closeFile = () => {
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );
    setFile(null);
  };

  return (
    <div
      className="experience"
      data-still={still}
      data-period={night ? "night" : "day"}
      data-immersed={immersed}
    >
      <Scene weather={weather} night={night} />
      <div className="experience-ui" hidden={immersed}>
        <a className="skip-link" href="#work">
          Explore the projects
        </a>
        <header className="site-header">
          <a href="#about" className="identity" aria-label="About Travis Sieck">
            <h1>
              Travis Sieck<span className="identity-dot">.</span>
            </h1>
            <p>Software & small experiments</p>
          </a>
          <nav className="main-nav" aria-label="Main navigation">
            <a href="#work">
              Work <span className="work-count">03</span>
            </a>
            <a href="#about">About</a>
            <a href="mailto:travis@sieck.dev" className="hello-link">
              Say hello <ArrowTopRightIcon />
            </a>
            <button
              ref={hideButton}
              type="button"
              className="view-button"
              onClick={() => setImmersed(true)}
              aria-label="Just the view — hide interface"
              title="Just the view"
            >
              <EyeNoneIcon />
              <span>Just the view</span>
            </button>
          </nav>
        </header>
        <main
          className="experience-controls"
          aria-label="Make yourself at home"
        >
          <div className="environment">
            <section
              className="environment-bar glass-panel"
              aria-label="Scene controls"
            >
              <div
                className="control-group period-control"
                role="group"
                aria-label="Time of day"
              >
                <button
                  type="button"
                  onClick={() => setNight(false)}
                  aria-pressed={!night}
                >
                  <SunIcon />
                  <span>Day</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNight(true)}
                  aria-pressed={night}
                >
                  <MoonIcon />
                  <span>Night</span>
                </button>
              </div>
              <span className="control-divider" />
              <div
                className="control-group weather-control"
                role="group"
                aria-label="Weather"
              >
                {(
                  [
                    { id: "clear", label: "Clear", Icon: SunIcon },
                    { id: "rain", label: "Rain", Icon: RainIcon },
                    { id: "fog", label: "Fog", Icon: FogIcon },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setWeather(id)}
                    aria-pressed={weather === id}
                  >
                    <Icon />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
              <span className="control-divider motion-divider" />
              <button
                type="button"
                className="icon-button motion-button"
                aria-label={
                  still ? "Resume scene motion" : "Pause scene motion"
                }
                aria-pressed={still}
                onClick={() => setStill((v) => !v)}
                title={still ? "Resume scene motion" : "Pause scene motion"}
              >
                {still ? <PlayIcon /> : <PauseIcon />}
              </button>
            </section>
          </div>
          <Instrument still={still} />
        </main>
      </div>
      {immersed && (
        <button
          ref={restoreButton}
          type="button"
          className="restore-interface glass-panel"
          onClick={restoreInterface}
        >
          <EyeOpenIcon /> Show controls <span>esc</span>
        </button>
      )}
      <FileDialog file={file} onClose={closeFile} />
    </div>
  );
}
