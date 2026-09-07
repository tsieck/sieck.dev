export type Project = {
  id: "mes-lite" | "rainpane" | "alicante" | "stillroom";
  name: string;
  summary: string;
  headline: string;
  category: string;
  description: string;
  status: string;
  year: string;
  repoUrl: string;
  primaryLink: { label: string; url: string };
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  imagePosition?: string;
  imageCaption?: string;
};

export const projects: Project[] = [
  {
    id: "mes-lite",
    name: "MES Lite",
    summary: "A workspace for the production floor",
    headline: "Define a process. Run a batch. Learn from the work.",
    category: "Manufacturing execution",
    description:
      "A manufacturing workspace for reusable operations, step-by-step batch execution, capacity planning, and production insights. Rebuilt from a tracker I originally made in Google Sheets and Apps Script. Explore the complete workflow in your own browser sandbox with fictional demo data—no account or installation needed.",
    status: "Browser demo / Local app",
    year: "2026",
    repoUrl: "https://github.com/tsieck/MES-Lite",
    primaryLink: {
      label: "Try it in your browser",
      url: "https://tsieck.github.io/MES-Lite/",
    },
    image: "/media/mes-lite-overview.jpg",
    imageAlt:
      "MES Lite operations overview showing active batches, production steps, and capacity information in a fictional demo workspace.",
    imageWidth: 1585,
    imageHeight: 1717,
    imagePosition: "top",
    imageCaption: "Operations overview with fictional demo batches.",
  },
  {
    id: "rainpane",
    name: "Rainpane",
    summary: "Weather for your desktop",
    headline: "Make everything but the task fade into rain.",
    category: "Ambient desktop focus",
    description:
      "A quiet, click-through desktop overlay that keeps the active window clear while the rest settles into rain, fog, droplets, and frost. Natural wet-glass effects, five atmospheric presets, and gentle scene and focus transitions make space for the task at hand. Runs locally, with no account or subscription.",
    status: "v0.1.13 / macOS + Windows",
    year: "2026",
    repoUrl: "https://github.com/tsieck/rainpane",
    primaryLink: {
      label: "Download Rainpane",
      url: "https://github.com/tsieck/rainpane/releases/latest",
    },
    image: "/media/rainpane-0.1.13-wet-glass.jpg",
    imageAlt:
      "Rainpane 0.1.13 rendering natural droplets and condensation over a blue-grey desktop backdrop.",
    imageWidth: 1920,
    imageHeight: 1080,
  },
  {
    id: "alicante",
    name: "Alicante Archive",
    summary: "A town, remembered",
    headline: "Some places disappear. Their stories don’t have to.",
    category: "Local history archive",
    description:
      "A source-led digital archive that makes scattered evidence from a vanished Colorado mining camp readable and searchable.",
    status: "Published / Static archive",
    year: "2026",
    repoUrl: "https://github.com/tsieck/Alicante-Archive",
    primaryLink: {
      label: "Explore the archive",
      url: "https://tsieck.github.io/Alicante-Archive/",
    },
    image: "/media/alicante-project.jpg",
    imageAlt: "The Alicante Archive homepage for a lost Colorado mining camp.",
    imageWidth: 1440,
    imageHeight: 900,
  },
  {
    id: "stillroom",
    name: "Stillroom",
    summary: "Ambient soundscapes that keep unfolding",
    headline: "Music that unfolds as you listen.",
    category: "Generative ambient instrument",
    description:
      "An ambient instrument that composes as you listen. Ten sound palettes combine layered synthesis, evolving harmonies, recurring melodic figures, and procedural rain. Shape the mix, space, and rhythm without restarting the performance, then save a variation to return to. Built with native Web Audio; no account or installation needed.",
    status: "Browser instrument / 10 sound palettes",
    year: "2026",
    repoUrl: "https://github.com/tsieck/ambient-soundscapes",
    primaryLink: {
      label: "Listen to Stillroom",
      url: "https://tsieck.github.io/ambient-soundscapes/",
    },
    image: "/media/stillroom-project.jpg",
    imageAlt:
      "Stillroom's Velvet room sound palette over a rainy cityscape, with playback, variation, and atmosphere controls.",
    imageWidth: 1265,
    imageHeight: 712,
  },
];
