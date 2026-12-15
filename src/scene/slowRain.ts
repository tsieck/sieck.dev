import { nightLaunch, type Glyph } from "./crt.ts";

// Start near the end of the turn on entry and Replay. After a rebuild, the
// computer turns through the entire arc. All durations are in seconds.
const pivot = 21.6;
const burstDuration = 2;
const fallRate = 0.4;
const buildRate = 0.9;
const rainAt = pivot + burstDuration;
const firstLanding = rainAt + 7.8 / fallRate;
export const timing = {
  pivot,
  replayAt: pivot - 4.5,
  rainAt,
  firstLanding,
  length: firstLanding + 11 / buildRate,
};

export function pivotAngle(t: number) {
  return t > 0 && t < pivot ? Math.sin((t / pivot) * Math.PI) * 0.075 : 0;
}

export function phaseAt(t: number) {
  if (t < pivot) return "Holding";
  if (t < rainAt) return "Breaking apart";
  if (t < firstLanding) return "Falling";
  return "Settling from the bottom";
}

function noise(n: number) {
  const value = Math.sin(n * 63.719 + 19.18) * 43687.89;
  return value - Math.floor(value);
}

const smooth = (n: number) => {
  const s = Math.min(1, Math.max(0, n));
  return s * s * (3 - 2 * s);
};

export type Drop = ReturnType<typeof planDrop>;
type LaunchSize = { width: number; height: number };

/** Schedule each sampled character once. The gaps between lanes lie beyond both
 * edges of the canvas, so its horizontal position never changes during rain. */
export function planRain(
  glyphs: Glyph[],
  width: number,
  height: number,
  launch: LaunchSize,
) {
  let top = height,
    bottom = 0;
  for (const g of glyphs) {
    top = Math.min(top, g.y);
    bottom = Math.max(bottom, g.y);
  }
  const span = Math.max(1, bottom - top);
  return glyphs.map((g) =>
    planDrop(g, width, height, (bottom - g.y) / span, launch),
  );
}

function planDrop(
  g: Glyph,
  width: number,
  height: number,
  row: number,
  launch: LaunchSize,
) {
  const seed = g.seed;
  const margin = 16;
  const travel = height + margin * 2;
  const impulse = nightLaunch(seed, launch.width, launch.height);
  const release = pivot;
  const fallSpeed =
    height * (0.255 + 0.1 * noise(seed + 17) + 0.035 * noise(seed + 23));
  const drift = {
    ...impulse,
    start: rainAt,
    x: g.x + impulse.vx * burstDuration,
    y:
      g.y +
      impulse.vy * burstDuration +
      impulse.gravity * burstDuration * burstDuration,
  };
  // Plan the full-speed vertical passes before stretching their duration.
  const exit = rainAt + Math.max(0, height + margin - drift.y) / fallSpeed;
  const rowDelay =
    row * 10 + 0.42 * noise(seed + 11) + 0.19 * noise(Math.round(g.x) + 41);
  const landing = rainAt + 7.8 + rowDelay;
  const finalSpeed = height * (0.28 + noise(seed + 5) * 0.095);
  const alignedAt = landing - (g.y + margin) / finalSpeed;

  // Fit whole vertical passes between the first exit and the final entry.
  // Longer journeys can take more passes, but never accelerate to catch up.
  // The simultaneous launch would otherwise return in a single dense wave.
  // Stagger re-entry above the viewport, reserving time for a full pass.
  const delay =
    Math.min(2.8, Math.max(0, alignedAt - exit - travel / (height * 0.396))) *
    noise(seed + 73);
  const reentry = exit + delay;
  const available = alignedAt - reentry;
  // Compensate for the shorter time available after staggered re-entry.
  // Round to complete passes so columns only change outside the viewport.
  const targetSpeed = height * (0.28 + 0.11 * noise(seed + 31));
  const passes = Math.max(
    1,
    Math.min(
      Math.round((available * targetSpeed) / travel),
      Math.floor((available * height * 0.396) / travel),
    ),
  );
  const period = available / passes;
  const lanes = Array.from(
    { length: passes },
    (_, i) => width * noise(seed * 13 + i * 331 + 47),
  );

  // Schedule landings independently of velocity. Work backwards to find
  // the last offscreen entry, then fit whole falling passes before it.
  const slowExit = rainAt + (exit - rainAt) / fallRate;
  const settle = firstLanding + rowDelay / buildRate;
  const descent = finalSpeed * fallRate;
  const entry = settle - (g.y + margin) / descent;
  const slowPeriod = period / fallRate;
  const count = Math.min(
    passes,
    Math.max(0, Math.floor((entry - slowExit) / slowPeriod)),
  );
  return {
    g,
    margin,
    travel,
    release,
    drift,
    exit: slowExit,
    landing: settle,
    alignedAt: entry,
    period: slowPeriod,
    reentry: entry - count * slowPeriod,
    lanes: lanes.slice(0, count),
    fadeDuration: 0.65 / fallRate,
    brightenDuration: 0.24 / fallRate,
    fallSpeed: fallSpeed * fallRate,
    finalSpeed: descent,
  };
}

export function rainPose(drop: Drop, t: number) {
  const { g, margin, travel, release, exit, alignedAt, landing, period } = drop;
  if (t <= release || t >= landing) return { x: g.x, y: g.y, alpha: 1 };
  if (t < exit) {
    const age = t - release;
    const { drift } = drop;
    if (t < drift.start)
      return {
        x: g.x + drift.vx * age,
        y: g.y + drift.vy * age + drift.gravity * age * age,
        alpha: 1 - age * 0.12,
      };
    const falling = t - drift.start;
    return {
      x: drift.x,
      y: drift.y + falling * drop.fallSpeed,
      alpha: 0.76 - 0.36 * smooth(falling / drop.fadeDuration),
    };
  }
  if (t < alignedAt) {
    if (t < drop.reentry || !drop.lanes.length)
      return { x: g.x, y: -margin, alpha: 0 };
    const pass = (t - drop.reentry) / period;
    const index = Math.min(drop.lanes.length - 1, Math.floor(pass));
    return {
      x: drop.lanes[index],
      y: (pass - index) * travel - margin,
      alpha: 0.4,
    };
  }
  // The last pass enters above the screen in the sampled column. Only its
  // height changes, right up to the instant the character sticks.
  const remaining = landing - t;
  return {
    x: g.x,
    y: g.y - remaining * drop.finalSpeed,
    alpha: 0.4 + 0.6 * smooth(1 - remaining / drop.brightenDuration),
  };
}
