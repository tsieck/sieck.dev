import { memo, type CSSProperties } from "react";

export type Weather = "clear" | "rain" | "fog";

export function RainIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <path d="M6 15H5a4 4 0 0 1-1-7.87A6 6 0 0 1 15.8 6a4.5 4.5 0 1 1 2.7 8.1H18M8 17l-1 3m6-3-1 3m6-3-1 3" />
    </svg>
  );
}

export function FogIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <path d="M3 7q3-3 6 0t6 0t6 0M3 12q3-3 6 0t6 0t6 0M3 17q3-3 6 0t6 0t6 0" />
    </svg>
  );
}

const drops = Array.from(
  { length: 72 },
  (_, i) =>
    ({
      left: `${(i * 47 + 13) % 108}%`,
      "--delay": `${-(i * 0.37)}s`,
      "--duration": `${1.1 + (i % 7) * 0.16}s`,
      "--drop-length": `${26 + (i % 5) * 12}px`,
      "--drop-opacity": `${0.1 + (i % 4) * 0.065}`,
    }) as CSSProperties,
);

export default memo(function Scene({
  weather,
  night,
}: {
  weather: Weather;
  night: boolean;
}) {
  return (
    <div
      className="scene"
      data-weather={weather}
      role="img"
      aria-label={`An imagined Colorado mountain valley ${night ? "at night, with stars, a warmly lit cabin, and a small campfire" : "in the last light of day"}. ${weather === "rain" ? "Rain falls across the landscape." : weather === "fog" ? "Mist drifts through the valley." : "The mountain air is still."}`}
    >
      <div className="scene-landscape">
        <img
          src="/media/landscape-day.jpg"
          width="1536"
          height="1024"
          alt=""
          fetchPriority="high"
          className="landscape-image landscape-day"
        />
        <img
          src="/media/landscape-night.jpg"
          width="1536"
          height="1024"
          alt=""
          fetchPriority="low"
          className="landscape-image landscape-night"
        />
        <svg
          className="night-lights"
          viewBox="0 0 1536 1024"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="campfire-glow">
              <stop stopColor="#ffb64d" stopOpacity=".7" />
              <stop offset=".28" stopColor="#f7a343" stopOpacity=".28" />
              <stop offset="1" stopColor="#f7a343" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cabin-glow">
              <stop stopColor="#ffc676" stopOpacity=".35" />
              <stop offset="1" stopColor="#ffc676" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g className="campfire-flicker">
            <ellipse
              cx="418"
              cy="959"
              rx="37"
              ry="25"
              fill="url(#campfire-glow)"
            />
            <path
              d="M414 960Q410 955 416 947Q416 952 420 954Q421 956 418 960Z"
              fill="#ffe4a0"
              opacity=".75"
            />
          </g>
          <ellipse cx="331" cy="927" rx="37" ry="28" fill="url(#cabin-glow)" />
        </svg>
      </div>
      <div className="weather-tint" />
      <div className="rain-layer" aria-hidden="true">
        {drops.map((style, i) => (
          <i key={i} style={style} />
        ))}
      </div>
      <div className="fog-bank">
        <div className="fog-layer fog-one" />
        <div className="fog-layer fog-two" />
      </div>
      <div className="scene-shade" />
    </div>
  );
});
