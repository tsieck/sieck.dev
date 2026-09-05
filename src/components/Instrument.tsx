import { memo, useEffect, useRef, useState } from "react";
import {
  PlayIcon,
  StopIcon,
  UpdateIcon,
  MixerHorizontalIcon,
  Cross1Icon,
} from "@radix-ui/react-icons";
import {
  defaultSettings,
  DriftEngine,
  type DriftSettings,
} from "../audio/drift";

const Oscilloscope = memo(function Oscilloscope({
  engine,
  still,
}: {
  engine: DriftEngine | null;
  still: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let frame = 0;
    let last = 0;
    const data = new Float32Array(2048);
    const draw = (time: number) => {
      if (time - last > (still ? 700 : 32)) {
        last = time;
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);
        if (engine) engine.graph.analyser.getFloatTimeDomainData(data);
        else data.fill(0);
        ctx.strokeStyle = engine ? "#ecece1" : "#828780";
        ctx.lineWidth = 1.8;
        ctx.shadowColor = "#ffffff";
        ctx.shadowBlur = engine ? 5 : 0;
        ctx.beginPath();
        for (let x = 0; x < w; x++) {
          const sample = data[Math.floor((x / w) * 1200)];
          const y = h / 2 + Math.max(-0.45, Math.min(0.45, sample * 4.5)) * h;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      if (!document.hidden) frame = requestAnimationFrame(draw);
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [engine, still]);
  return (
    <canvas
      ref={canvasRef}
      width="360"
      height="100"
      className="waveform"
      aria-label={
        engine
          ? "Live waveform of generated ambient music"
          : "Ambient waveform at rest"
      }
      role="img"
    />
  );
});

export default function Instrument({ still }: { still: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const playerRef = useRef<HTMLElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const settingsButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!expanded) return;
    settingsRef.current?.querySelector("input")?.focus({ preventScroll: true });
    const dismiss = (event: Event) => {
      if (
        event.target instanceof Node &&
        !playerRef.current?.contains(event.target)
      )
        setExpanded(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [expanded]);
  const [settings, setSettings] = useState<DriftSettings>(defaultSettings);
  const [seed, setSeed] = useState(71207);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const engine = useRef<DriftEngine | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      void engine.current?.stop();
      engine.current = null;
    };
  }, []);
  useEffect(() => {
    engine.current?.update(settings);
  }, [settings]);

  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (engine.current) {
        const current = engine.current;
        engine.current = null;
        setPlaying(false);
        await current.stop();
      } else {
        if (!("AudioContext" in window))
          throw new Error(
            "This browser cannot run the instrument. Try a current version of Safari, Chrome, or Firefox.",
          );
        const current = new DriftEngine(settings, seed);
        engine.current = current;
        await current.start();
        if (mounted.current) setPlaying(true);
        else await current.stop();
      }
    } catch (cause) {
      if (mounted.current) {
        setError(
          cause instanceof Error
            ? cause.message
            : "The instrument could not start. Try again.",
        );
        setPlaying(false);
      }
      void engine.current?.stop();
      engine.current = null;
    } finally {
      if (mounted.current) setBusy(false);
    }
  };
  const reseed = () => {
    const next =
      (crypto.getRandomValues(new Uint32Array(1))[0] % 90000) + 10000;
    setSeed(next);
    engine.current?.reseed(next);
  };
  const change = (key: keyof DriftSettings, value: number) =>
    setSettings((old) => ({ ...old, [key]: value }));

  return (
    <section
      ref={playerRef}
      className="ambient-player"
      onKeyDown={(event) => {
        if (event.key === "Escape" && expanded) {
          event.stopPropagation();
          setExpanded(false);
          settingsButtonRef.current?.focus();
        }
      }}
      aria-labelledby="instrument-title"
      data-playing={playing}
    >
      <p className="player-caption">
        {playing
          ? "Made as you listen."
          : "A little music for wherever you are."}
      </p>
      <div className="player-surface glass-panel">
        <div
          ref={settingsRef}
          className="sound-settings"
          id="sound-settings"
          role="region"
          aria-label="Sound settings"
          hidden={!expanded}
        >
          <div className="settings-heading">
            <span>Shape the sound</span>
            <span className="seed-number">{seed}</span>
          </div>
          <p>Slow notes, open space. Always unfolding.</p>
          {(
            [
              { key: "warmth", name: "Warmth", description: "Soften the tone" },
              {
                key: "space",
                name: "Space",
                description: "Add reverb and echoes",
              },
              {
                key: "wander",
                name: "Wander",
                description: "Explore more notes",
              },
              {
                key: "volume",
                name: "Volume",
                description: "Set the listening level",
              },
            ] as const
          ).map(({ key, name, description }) => (
            <label key={key} className="sound-slider">
              <span>{name}</span>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={settings[key]}
                aria-label={name}
                aria-valuetext={`${settings[key]} percent. ${description}`}
                onChange={(e) => change(key, Number(e.target.value))}
              />
              <output aria-hidden="true">{settings[key]}</output>
            </label>
          ))}
          <button
            className="reseed-button"
            type="button"
            onClick={reseed}
            disabled={busy}
          >
            <UpdateIcon /> New composition
          </button>
        </div>
        <div className="player-transport">
          <button
            type="button"
            className="listen-button"
            onClick={() => void toggle()}
            disabled={busy}
            aria-pressed={playing}
            aria-label={playing ? "Stop listening" : "Start listening"}
            title={playing ? "Stop listening" : "Start listening"}
          >
            {playing ? <StopIcon /> : <PlayIcon />}
          </button>
          <div className="player-title">
            <h2 id="instrument-title">Drift</h2>
            <span>
              {busy
                ? "One moment…"
                : playing
                  ? "Composing now"
                  : "Generative ambient"}
            </span>
          </div>
          <Oscilloscope
            engine={playing ? engine.current : null}
            still={still}
          />
          <button
            type="button"
            ref={settingsButtonRef}
            className="icon-button settings-button"
            aria-label={
              expanded ? "Close sound settings" : "Open sound settings"
            }
            aria-expanded={expanded}
            aria-controls="sound-settings"
            onClick={() => setExpanded((v) => !v)}
            title="Shape the sound"
          >
            {expanded ? <Cross1Icon /> : <MixerHorizontalIcon />}
          </button>
        </div>
      </div>
      <p className="sr-only" role="status">
        {playing
          ? `Ambient generator playing. Composition ${seed}.`
          : "Ambient generator off."}
      </p>
      {error && (
        <p className="audio-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
