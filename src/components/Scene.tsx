import { memo, useEffect, useRef, useState } from "react";
import { createSampler, type Glyph } from "../scene/crt";
import {
  timing,
  pivotAngle,
  phaseAt,
  planRain,
  rainPose,
  type Drop,
} from "../scene/slowRain";
import { fallbackComputer } from "../scene/fallback";
import type { PelagicRenderer } from "../scene/pelagic/cameo.js";
import {
  WATERLINE,
  waterlineCrtTime,
  waterlinePhase,
  waterlinePivot,
} from "../scene/pelagicTiming";

const experienceImmersed = (node: HTMLElement) =>
  node.closest(".experience")?.getAttribute("data-immersed") === "true";

export default memo(function Scene({
  night,
  still,
  replay,
  reducedMotion,
}: {
  night: boolean;
  still: boolean;
  replay: number;
  reducedMotion: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const [phase, setPhase] = useState<string>(() => phaseAt(0));
  const settings = useRef({ night, still, reducedMotion });
  const elapsed = useRef(night || still ? 0 : timing.replayAt);
  const lastReplay = useRef(replay);
  const lastNight = useRef(night);
  settings.current = { night, still, reducedMotion };
  useEffect(() => {
    if (lastReplay.current !== replay || lastNight.current !== night) {
      elapsed.current = night || still ? 0 : timing.replayAt;
      lastReplay.current = replay;
      lastNight.current = night;
    }
    if (reducedMotion) elapsed.current = 0;
  }, [night, replay, still, reducedMotion]);

  useEffect(() => {
    const node = canvas.current,
      container = stage.current;
    if (!node || !container) return;
    const ctx = node.getContext("2d");
    if (!ctx) {
      setFallback(true);
      return;
    }
    let sampler: ReturnType<typeof createSampler> | null = null;
    let glyphs: Glyph[] = [],
      frame = 0,
      last = 0,
      lastPaint = 0;
    let width = 0,
      height = 0,
      fontSize = 10,
      sampleAngle = NaN,
      modelWidth = 0,
      modelHeight = 0,
      offsetX = 0,
      offsetY = 0;
    let clearZones: { x: number; y: number; width: number; height: number }[] =
      [];
    let disposed = false;
    let activePhase: string | null = null;
    let pelagic: PelagicRenderer | null = null;
    let makePelagic: typeof import("../scene/pelagic/cameo.js").cameo | null = null;
    let requestedPelagic = false;
    let failedPelagic = false;
    const useCrtOnly = () => {
      failedPelagic = true;
      elapsed.current = 0;
      cachedState = "";
      if (pelagic) {
        const retired = pelagic;
        pelagic = null;
        // Context-loss callbacks can be raised while the renderer is active.
        queueMicrotask(() => retired.dispose());
      }
    };
    let cachedState = "";
    let drops: Drop[] = [];
    let restingGlyphs: Glyph[] = [];
    const loseContext = (event: Event) => {
      event.preventDefault();
      setFallback(true);
      cancelAnimationFrame(frame);
    };
    const samplePoints = (angle = 0) =>
      sampler!
        .sample(modelWidth, modelHeight, angle)
        .map((g) => ({ ...g, x: g.x + offsetX, y: g.y + offsetY }));
    const size = () => {
      if (disposed) return;
      modelWidth = container.clientWidth;
      modelHeight = container.clientHeight;
      const experience = container.closest<HTMLElement>(".experience")!;
      const whole = experience.getBoundingClientRect(),
        art = container.getBoundingClientRect();
      width = experience.clientWidth;
      height = experience.clientHeight;
      offsetX = art.left - whole.left;
      offsetY = art.top - whole.top;
      node.style.position = "absolute";
      node.style.left = `${-offsetX}px`;
      node.style.top = `${-offsetY}px`;
      node.style.width = `${width}px`;
      node.style.height = `${height}px`;
      clearZones = [
        ...experience.querySelectorAll<HTMLElement>(
          ".hero-copy, .site-header, .experience-controls",
        ),
      ]
        .filter((el) => el.getBoundingClientRect().width)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return {
            x: r.left - whole.left - 10,
            y: r.top - whole.top - 10,
            width: r.width + 20,
            height: r.height + 20,
          };
        });
      if (!width || !height || !modelWidth || !modelHeight) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      node.width = Math.round(width * dpr);
      node.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fontSize = modelWidth < 520 ? 5.5 : 9.5;
      const columns = Math.ceil(modelWidth / (fontSize * 0.63));
      const rows = Math.ceil(modelHeight / (fontSize * 1.12));
      if (sampler) {
        sampler.canvas.removeEventListener("webglcontextlost", loseContext);
        sampler.dispose();
      }
      try {
        sampler = createSampler(columns, rows, modelWidth / modelHeight);
        sampler.canvas.addEventListener("webglcontextlost", loseContext);
        sampleAngle = NaN;
        cachedState = "";
        // The resting sample is also the exact start and end of the rain.
        restingGlyphs = samplePoints();
        glyphs = restingGlyphs;
        drops = planRain(restingGlyphs, width, height, {
          width: modelWidth,
          height: modelHeight,
        });
        setFallback(false);
      } catch {
        sampler = null;
        setFallback(true);
      }
    };
    const draw = (now: number) => {
      if (disposed || document.hidden) return;
      const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      const { night: dark, still: paused, reducedMotion: reduced } = settings.current;
      if (sampler && dark && !paused && !reduced && !requestedPelagic) {
        requestedPelagic = true;
        void import("../scene/pelagic/cameo.js")
          .then(({ cameo }) => {
            if (!disposed) makePelagic = cameo;
          })
          .catch(() => { if (!disposed) useCrtOnly(); });
      }
      const showWaterline = dark && !failedPelagic && !reduced;
      const duration = showWaterline ? WATERLINE.length : timing.length;
      if (!paused && !reduced) {
        const next = (elapsed.current + delta) % duration;
        elapsed.current = showWaterline && !makePelagic ? Math.min(next, WATERLINE.enter) : next;
      }
      const cycleTime = elapsed.current;
      const t = showWaterline ? waterlineCrtTime(cycleTime) : cycleTime;
      const inWater = showWaterline && cycleTime > WATERLINE.enter && cycleTime < WATERLINE.leave;
      const crtPhase = phaseAt(t);
      const currentPhase = inWater ? waterlinePhase(cycleTime) : crtPhase;
      if (activePhase !== currentPhase) {
        activePhase = currentPhase;
        setPhase(currentPhase);
      }
      const state = `${cycleTime}-${dark}-${reduced}-${width}-${height}-${!!makePelagic}`;
      if (sampler && now - lastPaint > 30 && state !== cachedState) {
        lastPaint = now;
        cachedState = state;
        const angle = reduced ? 0 : showWaterline ? waterlinePivot(cycleTime) : pivotAngle(t);
        // Small steps keep the slower turn visible. Reuse the resting sample
        // throughout the rain so every landing has the correct glyph index.
        if (angle === 0) {
          glyphs = restingGlyphs;
          sampleAngle = 0;
        } else if (
          !Number.isFinite(sampleAngle) ||
          Math.abs(angle - sampleAngle) > 0.0004
        ) {
          glyphs = samplePoints(angle);
          sampleAngle = angle;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.font = `400 ${fontSize}px "IBM Plex Mono", monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const palette = dark
          ? ["#d0d5c9", "#7daba9", "#d8a782"]
          : ["#3f4948", "#517d7a", "#955f40"];
        const maskRain = !experienceImmersed(container);
        for (let i = 0; i < glyphs.length; i++) {
          const glyph = glyphs[i];
          const pose =
            crtPhase === "Holding"
              ? { x: glyph.x, y: glyph.y, alpha: 1 }
              : rainPose(drops[i], t);
          if (
            pose.y < -12 ||
            pose.y > height + 12 ||
            pose.x < -12 ||
            pose.x > width + 12
          )
            continue;
          ctx.fillStyle = palette[glyph.tone];
          let legibility = 1;
          if (maskRain) {
            for (const zone of clearZones) {
              const dx = Math.max(
                zone.x - pose.x,
                0,
                pose.x - zone.x - zone.width,
              );
              const dy = Math.max(
                zone.y - pose.y,
                0,
                pose.y - zone.y - zone.height,
              );
              const distance = Math.hypot(dx, dy);
              legibility = Math.min(
                legibility,
                0.07 + 0.93 * Math.min(1, distance / 38),
              );
            }
          }
          ctx.globalAlpha = pose.alpha * legibility;
          ctx.fillText(glyph.character, pose.x, pose.y);
        }
        ctx.globalAlpha = 1;
        if (inWater && makePelagic) {
          try {
            pelagic ??= makePelagic(useCrtOnly);
            pelagic.draw(ctx, cycleTime, width, height, maskRain ? clearZones : []);
          } catch {
            // A second context is optional; the original CRT stays usable.
            useCrtOnly();
          }
        }
      }
      frame = requestAnimationFrame(draw);
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (!document.hidden) frame = requestAnimationFrame(draw);
    };
    const resize = new ResizeObserver(size);
    resize.observe(container);
    size();
    document.fonts.ready.then(() => {
      if (!disposed) cachedState = "";
    });
    document.addEventListener("visibilitychange", visibility);
    frame = requestAnimationFrame(draw);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      pelagic?.dispose();
      if (sampler) {
        sampler.canvas.removeEventListener("webglcontextlost", loseContext);
        sampler.dispose();
      }
    };
  }, []);

  return (
    <section
      className="scene"
      aria-label="Night Shift: animated ASCII art"
    >
      <div className="scene-stage" ref={stage}>
        <canvas
          ref={canvas}
          hidden={fallback}
          role="img"
          aria-label="An ASCII CRT dissolves into rain; in Night mode, the rain forms an underwater scene and a swimming humpback whale."
        />
        {fallback && (
          <pre
            className="ascii-fallback"
            role="img"
            aria-label="A static character drawing of a CRT desktop computer."
          >
            {fallbackComputer}
          </pre>
        )}
      </div>
      <div className="scene-caption">
        <span className="phase-dot" />
        <span>{fallback ? "Still frame" : still ? "Paused" : phase}</span>
        <span className="caption-rule" />
        <span>Software & small experiments</span>
      </div>
    </section>
  );
});
