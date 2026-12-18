import { timing } from "./slowRain.ts";

export const WATERLINE = { enter: 7.5, recede: 63, leave: 67.5, length: 75 };

export function waterlineCrtTime(t: number) {
  const blend = (from: number, to: number, amount: number) =>
    from + (to - from) * amount;
  if (t < WATERLINE.enter) return 16.1 + t;
  if (t < WATERLINE.recede)
    return blend(timing.rainAt, 38.35, (t - WATERLINE.enter) / 55.5);
  if (t < WATERLINE.leave)
    return blend(38.35, 42.7, (t - WATERLINE.recede) / 4.5);
  return blend(
    42.7,
    timing.length - 0.005,
    Math.min(1, (t - WATERLINE.leave) / 7),
  );
}

export function waterlinePivot(t: number) {
  return t >= 5.5 ? 0 : 0.032 * Math.sin((Math.PI * t) / 5.5) ** 2;
}

export function waterlinePhase(t: number) {
  if (t < 11.9) return "Descending";
  if (t < 19.9) return "Assembling Pelagic";
  if (t < 60.5) return "Pelagic";
  return "Returning to rain";
}
