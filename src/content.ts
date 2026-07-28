export type Project = {
  name: string;
  number: string;
  category: string;
  description: string;
  status: string;
  year: string;
  repoUrl: string;
  detailUrl?: string;
  siteUrl?: string;
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
};

export const navItems = [
  { label: "Work", href: "#projects" },
  { label: "About", href: "#about" },
];

export const projects: Project[] = [
  {
    name: "Rainpane",
    number: "01",
    category: "Ambient desktop focus",
    description:
      "A transparent desktop overlay that lets rain, fog, and glass settle around the work while the active window stays clear. No timers, blockers, or notifications.",
    status: "Alpha / macOS + Windows",
    year: "2026",
    repoUrl: "https://github.com/tsieck/rainpane",
    detailUrl: "#rainpane",
    image: "/media/rainpane-focus-poster.png",
    imageAlt:
      "Rainpane adding rain and fog around a clear GitHub window on a desktop at dusk.",
    imageWidth: 1200,
    imageHeight: 593,
  },
  {
    name: "Alicante Archive",
    number: "02",
    category: "Local history archive",
    description:
      "A source-led digital archive that makes scattered evidence from a vanished Colorado mining camp readable and searchable.",
    status: "Published / Static archive",
    year: "2026",
    repoUrl: "https://github.com/tsieck/Alicante-Archive",
    siteUrl: "https://tsieck.github.io/Alicante-Archive/",
    image: "/media/alicante-project.jpg",
    imageAlt: "The Alicante Archive homepage for a lost Colorado mining camp.",
    imageWidth: 1440,
    imageHeight: 900,
  },
  {
    name: "Prime Bloom",
    number: "03",
    category: "Generative ambient instrument",
    description:
      "A contemplative audio-visual instrument that maps a polar prime spiral into a field of light and sparse ambient sound.",
    status: "Published / Canvas + Web Audio",
    year: "2026",
    repoUrl: "https://github.com/tsieck/Prime-Bloom",
    siteUrl: "https://tsieck.github.io/Prime-Bloom/",
    image: "/media/prime-bloom-project.jpg",
    imageAlt: "Prime Bloom's dark opening screen with warm serif typography.",
    imageWidth: 1440,
    imageHeight: 900,
  },
];
