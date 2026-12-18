export type QuietZone = { x: number; y: number; width: number; height: number };
export type PelagicRenderer = {
  draw(
    ctx: CanvasRenderingContext2D,
    seconds: number,
    width: number,
    height: number,
    quietZones: QuietZone[],
  ): void;
  dispose(): void;
};
export function cameo(onContextLoss: () => void): PelagicRenderer;
