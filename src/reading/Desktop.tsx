import { useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowTopRightIcon,
  Cross1Icon,
  GitHubLogoIcon,
  PlusIcon,
} from "@radix-ui/react-icons";
import type { FileId } from "../App";
import { projects, type Project } from "../content";
import Tile from "./Tile";

const descriptions = {
  "mes-lite": {
    line: "Plan and run production batches with fictional demo data.",
    action: "Try demo",
  },
  rainpane: {
    line: "Rain falls across your desktop while your active window stays clear.",
    action: "Download",
  },
  stillroom: {
    line: "Stillroom composes ambient music in your browser as you listen.",
    action: "Listen",
  },
} satisfies Record<Project["id"], { line: string; action: string }>;
const email = "mailto:travis@sieck.dev";
const github = "https://github.com/tsieck";

function Work() {
  return (
    <section className="desk-work">
      <ol>
        {projects.map((project) => (
          <li key={project.id}>
            <a
              href={"#" + project.id}
              data-item={project.id}
              aria-label={"Open " + project.name + " project"}
            >
              <Tile id={project.id} />
              <span>{project.name}</span>
            </a>
          </li>
        ))}
      </ol>
      <a href={github} className="desk-link" target="_blank" rel="noreferrer">
        <GitHubLogoIcon /> More on GitHub <ArrowTopRightIcon />
      </a>
    </section>
  );
}

function Contact() {
  return (
    <article className="desk-contact" data-item="about">
      <Tile id="about" />
      <h2 id="desk-title">
        Travis Sieck<span>.</span>
      </h2>
      <p>
        I spent a decade in manufacturing. Now I build software for the floor
        and a few things just for fun.
      </p>
      <div className="desk-actions">
        <a className="desk-link" href={email}>
          Say hello <ArrowTopRightIcon />
        </a>
        <a className="desk-link" href={github} target="_blank" rel="noreferrer">
          <GitHubLogoIcon /> GitHub
        </a>
      </div>
    </article>
  );
}

function Picture({ project }: { project: Project }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [zoom, setZoom] = useState(false);
  const image = (
    <img
      src={project.image}
      width={project.imageWidth}
      height={project.imageHeight}
      alt={project.imageAlt}
      style={{ objectPosition: project.imagePosition }}
    />
  );
  return (
    <>
      <button
        className="desk-picture"
        ref={opener}
        aria-label={"Enlarge " + project.name + " screenshot"}
        onClick={() => dialog.current?.showModal()}
      >
        {image}
        <span>
          <PlusIcon /> Enlarge
        </span>
      </button>
      <dialog
        className="desk-zoom"
        ref={dialog}
        aria-label={project.name + " screenshot"}
        onClose={() => {
          setZoom(false);
          opener.current?.focus({ preventScroll: true });
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <button className="desk-link" onClick={() => dialog.current?.close()}>
            Close image <Cross1Icon />
          </button>
        </div>
        <button
          className="desk-zoom-toggle"
          aria-label="Zoom image"
          aria-pressed={zoom}
          onClick={() => setZoom((z) => !z)}
        >
          {image}
        </button>
      </dialog>
    </>
  );
}

const rainpaneDemos = [
  {
    id: "wet-glass",
    label: "Wet glass",
    video: "/media/rainpane-0.1.13-wet-glass.mp4",
    poster: "/media/rainpane-storm.jpg",
    description: "Rainpane 0.1.13 wet-glass desktop demonstration",
  },
  {
    id: "focus",
    label: "Focus clarity",
    video: "/media/rainpane-focus-compact.mp4",
    poster: "/media/rainpane-clear.jpg",
    description: "Rainpane focus clarity demonstration",
  },
];

function RainpaneDemos() {
  const [demo, setDemo] = useState(rainpaneDemos[0]);
  const [playing, setPlaying] = useState(false);
  return (
    <div className="rainpane-demos">
      <div
        className="demo-tabs flex gap-2"
        role="group"
        aria-label="Rainpane demo selection"
      >
        {rainpaneDemos.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={demo.id === option.id}
            onClick={() => {
              if (demo !== option) {
                setPlaying(false);
                setDemo(option);
              }
            }}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="demo-frame">
        <video
          key={demo.id}
          controls
          playsInline
          preload="none"
          onPlaying={() => setPlaying(true)}
          aria-describedby={playing ? undefined : "poster-label"}
          poster={demo.poster}
          aria-label={demo.description}
        >
          <source src={demo.video} type="video/mp4" />
          Your browser does not support embedded video.
        </video>
        {!playing && <span id="poster-label">Redesign preview</span>}
      </div>
    </div>
  );
}

function Detail({ index }: { index: number }) {
  const project = projects[index],
    next = projects[(index + 1) % projects.length];
  const { line, action } = descriptions[project.id];
  return (
    <article className="desk-project" data-item={project.id}>
      <header>
        <Tile id={project.id} />
        <div>
          <h2 id="desk-title">{project.name}</h2>
          <p>{line}</p>
        </div>
        <div className="desk-actions">
          <a
            className="desk-link"
            href={project.primaryLink.url}
            target="_blank"
            rel="noreferrer"
          >
            {action} <ArrowTopRightIcon />
          </a>
          <a
            className="desk-link"
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
          >
            <GitHubLogoIcon /> Source
          </a>
        </div>
      </header>
      {project.id === "rainpane" ? (
        <RainpaneDemos />
      ) : (
        <Picture project={project} />
      )}
      <footer>
        <a className="desk-link" href="#work">
          <ArrowLeftIcon />
          Work
        </a>
        <a
          className="desk-link"
          href={"#" + next.id}
          aria-label={"Next project, " + next.name}
        >
          {next.name} <ArrowRightIcon />
        </a>
      </footer>
    </article>
  );
}

export default function Desktop({
  file,
  close,
}: {
  file: FileId;
  close: () => void;
}) {
  const panel = useRef<HTMLDialogElement>(null);
  const exit = useRef<HTMLButtonElement>(null);
  const previous = useRef(file);
  const index = projects.findIndex((p) => p.id === file);
  useLayoutEffect(() => {
    const el = panel.current!;
    const opener = document.activeElement;
    const fallback = previous.current === "about" ? "#about" : "#work";
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    el.showModal();
    return () => {
      el.close();
      document.body.style.overflow = overflow;
      const target =
        opener instanceof HTMLElement &&
        opener.isConnected &&
        opener !== document.body
          ? opener
          : document.querySelector<HTMLElement>(
              '.main-nav a[href="' + fallback + '"]',
            );
      target?.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
    const el = panel.current!;
    el.scrollTop = 0;
    const item =
      file === "work"
        ? el.querySelector<HTMLElement>(
            '.desk-work a[data-item="' + previous.current + '"]',
          )
        : null;
    previous.current = file;
    if (item) item.focus();
    else exit.current?.focus({ preventScroll: true });
  }, [file]);

  return (
    <dialog
      className="desktop-window"
      ref={panel}
      data-page={file}
      aria-labelledby="desk-title"
      onCancel={(event) => {
        if (event.target === panel.current) {
          event.preventDefault();
          close();
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      onKeyDown={(event) => {
        if (
          event.key !== "Tab" ||
          event.currentTarget.querySelector("dialog[open]")
        )
          return;
        const items = [
          ...event.currentTarget.querySelectorAll<HTMLElement>(
            "a[href],button:not(:disabled),video[controls]",
          ),
        ].filter((el) => el.getClientRects().length);
        const first = items[0],
          last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }}
    >
      <div className="desk-sheet">
        <nav aria-label="Portfolio pages">
          {file === "work" ? (
            <h2 id="desk-title">
              Work<span>.</span>
            </h2>
          ) : (
            <a className="desk-link" href="#work">
              <ArrowLeftIcon /> Work
            </a>
          )}
          <div className="desk-stripes" aria-hidden="true" />
          {file !== "about" && (
            <>
              <a className="desk-link" href="#about">
                About
              </a>
              <a className="desk-link" href={email}>
                Say hello <ArrowTopRightIcon />
              </a>
            </>
          )}
          <button
            ref={exit}
            className="desk-close"
            aria-label="Back to scene"
            title="Close"
            onClick={close}
          >
            <Cross1Icon />
          </button>
        </nav>
        {file === "work" ? (
          <Work />
        ) : file === "about" ? (
          <Contact />
        ) : (
          <Detail key={file} index={index} />
        )}
      </div>
    </dialog>
  );
}
