import { useEffect, useRef, useState } from "react";
import {
  ArrowTopRightIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  SunIcon,
  EyeOpenIcon,
  EyeNoneIcon,
  ReloadIcon,
} from "@radix-ui/react-icons";
import Instrument from "./components/Instrument";
import Scene from "./components/Scene";
import Desktop from "./reading/Desktop";
import { projects, type Project } from "./content";

export type FileId = Project["id"] | "about" | "work";
const getFile = (): FileId | null => {
  const id = window.location.hash.slice(1);
  if (id === "about" || id === "work") return id;
  const project = projects.find((item) => item.id === id);
  if (project) return project.id;
  // Retired project bookmarks stay local and open the current Work window.
  return id === "prime" || id === "alicante" ? "work" : null;
};

export default function App() {
  const [replay, setReplay] = useState(0);
  const [file, setFile] = useState<FileId | null>(() => getFile());
  const [night, setNight] = useState(true);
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
      ?.setAttribute("content", night ? "#171d1d" : "#f3f0e7");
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
    try {
      window.history.replaceState(null, "", window.location.href.split("#")[0]);
    } catch {
      // Some local-file browsers restrict History API changes on opaque origins.
      window.location.hash = "";
    }
    setFile(null);
  };

  return (
    <div
      className="experience"
      data-scene="night-shift"
      data-still={still}
      data-period={night ? "night" : "day"}
      data-immersed={immersed}
    >
      <Scene
        night={night}
        still={still || file !== null}
        replay={replay}
        reducedMotion={
          still && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        }
      />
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
            <a
              href="#work"
              aria-current={
                file === "work" || projects.some((p) => p.id === file)
                  ? "page"
                  : undefined
              }
            >
              Work{" "}
              <span className="work-count">
                {String(projects.length).padStart(2, "0")}
              </span>
            </a>
            <a
              href="#about"
              aria-current={file === "about" ? "page" : undefined}
            >
              About
            </a>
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
        <div className="hero-copy">
          <h2>Your workflow needs a reboot.</h2>
          <p>I can help with that.</p>
        </div>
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
              <button
                type="button"
                className="replay-button"
                onClick={() => {
                  setStill(false);
                  setReplay((value) => value + 1);
                }}
                aria-label="Replay computer assembly"
              >
                <ReloadIcon />
                <span>Replay</span>
              </button>
              <span className="control-divider motion-divider" />
              <button
                type="button"
                className="icon-button motion-button"
                aria-label={still ? "Resume animation" : "Pause animation"}
                aria-pressed={still}
                onClick={() => {
                  setStill(!still);
                }}
                title={still ? "Resume animation" : "Pause animation"}
              >
                {still ? <PlayIcon /> : <PauseIcon />}
                <span>{still ? "Resume" : "Pause"}</span>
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
      {file && <Desktop file={file} close={closeFile} />}
    </div>
  );
}
