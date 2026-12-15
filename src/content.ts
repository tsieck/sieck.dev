export type Project = {
  id: "mes-lite" | "rainpane" | "stillroom";
  name: string;
  repoUrl: string;
  primaryLink: { label: string; url: string };
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  imagePosition?: string;
};

export const projects: Project[] = [
  {
    id: "mes-lite",
    name: "MES Lite",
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
  },
  {
    id: "rainpane",
    name: "Rainpane",
    repoUrl: "https://github.com/tsieck/rainpane",
    primaryLink: {
      label: "Download Rainpane",
      url: "https://github.com/tsieck/rainpane/releases/latest",
    },
    image: "/media/rainpane-storm.jpg",
    imageAlt:
      "Rainpane showing water beads and streaks of rain on fogged glass over blurred city lights.",
    imageWidth: 1280,
    imageHeight: 720,
  },
  {
    id: "stillroom",
    name: "Stillroom",
    repoUrl: "https://github.com/tsieck/ambient-soundscapes",
    primaryLink: {
      label: "Listen to Stillroom",
      url: "https://tsieck.github.io/ambient-soundscapes/",
    },
    image: "/media/stillroom-rainy-city.jpg",
    imageAlt:
      "Stillroom’s Velvet room player and mixer above the illustrated Rainy city lake at dusk.",
    imageWidth: 1536,
    imageHeight: 864,
  },
];
