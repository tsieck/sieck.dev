export type Project = {
  id: "mes-lite" | "rainpane" | "alicante" | "prime";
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
    id: "prime",
    name: "Prime Bloom",
    summary: "Prime numbers making music",
    headline: "What do prime numbers sound like?",
    category: "Generative ambient instrument",
    description:
      "A contemplative audio-visual instrument that maps a polar prime spiral into a field of light and sparse ambient sound.",
    status: "Published / Canvas + Web Audio",
    year: "2026",
    repoUrl: "https://github.com/tsieck/Prime-Bloom",
    primaryLink: {
      label: "Play Prime Bloom",
      url: "https://tsieck.github.io/Prime-Bloom/",
    },
    image: "/media/prime-bloom-project.jpg",
    imageAlt: "Prime Bloom's dark opening screen with warm serif typography.",
    imageWidth: 1440,
    imageHeight: 900,
  },
];
