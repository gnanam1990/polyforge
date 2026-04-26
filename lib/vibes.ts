export type VibeKey =
  | "cyberpunk"
  | "minimal"
  | "degen"
  | "zen"
  | "retro"
  | "brutalist";

export interface Vibe {
  key: VibeKey;
  name: string;
  tagline: string;
  description: string;
  colors: {
    bg: string;
    bgElev: string;
    fg: string;
    muted: string;
    border: string;
    accent: string;
    yes: string;
    no: string;
    buttonText: string;
    yesText: string;
    noText: string;
  };
  typography: {
    displayFont: string;
    bodyFont: string;
    monoFont: string;
  };
  motion: {
    easing: string;
    durationBase: number;
    microStyle: "subtle" | "punchy" | "playful";
  };
  layout: {
    density: "sparse" | "balanced" | "dense";
    radius: number;
    borderStyle: "hairline" | "solid" | "heavy";
  };
  copyTone: {
    buttonLabels: [string, string, string];
  };
}

const MONO_STACK = `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
const SATOSHI_STACK = `"Satoshi", system-ui, -apple-system, sans-serif`;
const FRAUNCES_STACK = `"Fraunces", Georgia, serif`;
const VT323_STACK = `"VT323", ui-monospace, monospace`;
const COURIER_STACK = `"Courier Prime", "Courier New", monospace`;

export const VIBES: Record<VibeKey, Vibe> = {
  cyberpunk: {
    key: "cyberpunk",
    name: "Cyberpunk Terminal",
    tagline: "Neon. Glitch. Data streams.",
    description:
      "Mono-first UI with electric green accents and heavy hairline grids. High-contrast, data-dense, unapologetically technical.",
    colors: {
      bg: "#050510",
      bgElev: "#0B0B1C",
      fg: "#E6F9F1",
      muted: "#5B6478",
      border: "#1B2440",
      accent: "#00FFA3",
      yes: "#00FFA3",
      no: "#FF2E7E",
      buttonText: "#FFFFFF",
      yesText: "#FFFFFF",
      noText: "#FFFFFF",
    },
    typography: {
      displayFont: MONO_STACK,
      bodyFont: MONO_STACK,
      monoFont: MONO_STACK,
    },
    motion: {
      easing: "cubic-bezier(0.2, 0.9, 0.1, 1)",
      durationBase: 120,
      microStyle: "punchy",
    },
    layout: { density: "dense", radius: 4, borderStyle: "heavy" },
    copyTone: { buttonLabels: ["BUY YES // 42¢", "BID_YES 42", ">> YES 42¢"] },
  },

  minimal: {
    key: "minimal",
    name: "Minimal Swiss",
    tagline: "Clean. Quiet. Considered.",
    description:
      "Generous whitespace, hairline rules, and quiet typography. Base blue as the single accent. Calm by design.",
    colors: {
      bg: "#FAFAFA",
      bgElev: "#FFFFFF",
      fg: "#0A0A0A",
      muted: "#8A8A8A",
      border: "#E4E4E4",
      accent: "#0052FF",
      yes: "#0052FF",
      no: "#111111",
      buttonText: "#FFFFFF",
      yesText: "#FFFFFF",
      noText: "#FFFFFF",
    },
    typography: {
      displayFont: SATOSHI_STACK,
      bodyFont: SATOSHI_STACK,
      monoFont: MONO_STACK,
    },
    motion: {
      easing: "cubic-bezier(0.4, 0, 0.2, 1)",
      durationBase: 220,
      microStyle: "subtle",
    },
    layout: { density: "sparse", radius: 8, borderStyle: "hairline" },
    copyTone: { buttonLabels: ["Buy YES at 42¢", "Long — 42¢", "Yes · 42¢"] },
  },

  degen: {
    key: "degen",
    name: "Degen Casino",
    tagline: "Lights. Money. Volatility.",
    description:
      "Gold-on-maroon with italic serif swagger. Built for risk-takers — feels like a Vegas poker floor in a browser tab.",
    colors: {
      bg: "#1A0A0A",
      bgElev: "#25110F",
      fg: "#FFE8B8",
      muted: "#B38A6B",
      border: "#4A2318",
      accent: "#FFD700",
      yes: "#FFD700",
      no: "#C1121F",
      buttonText: "#0A0B1F",
      yesText: "#FFFFFF",
      noText: "#FFFFFF",
    },
    typography: {
      displayFont: FRAUNCES_STACK,
      bodyFont: SATOSHI_STACK,
      monoFont: MONO_STACK,
    },
    motion: {
      easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      durationBase: 180,
      microStyle: "punchy",
    },
    layout: { density: "balanced", radius: 12, borderStyle: "solid" },
    copyTone: { buttonLabels: ["APE YES 42¢", "SEND IT 42¢", "YES 42¢ 🎰"] },
  },

  zen: {
    key: "zen",
    name: "Zen Garden",
    tagline: "Soft. Seasonal. Slow.",
    description:
      "Warm paper tones, sage accents, rounded forms. A prediction market that feels like a meditation app.",
    colors: {
      bg: "#F5F1EA",
      bgElev: "#FBF8F2",
      fg: "#2C2A26",
      muted: "#8A857B",
      border: "#E3DDD1",
      accent: "#7A9E7E",
      yes: "#7A9E7E",
      no: "#C97B63",
      buttonText: "#FFFFFF",
      yesText: "#FFFFFF",
      noText: "#FFFFFF",
    },
    typography: {
      displayFont: FRAUNCES_STACK,
      bodyFont: FRAUNCES_STACK,
      monoFont: MONO_STACK,
    },
    motion: {
      easing: "cubic-bezier(0.25, 0.1, 0.25, 1)",
      durationBase: 420,
      microStyle: "subtle",
    },
    layout: { density: "sparse", radius: 16, borderStyle: "hairline" },
    copyTone: {
      buttonLabels: ["Place — Yes, 42¢", "Yes, quietly", "Mark yes · 42¢"],
    },
  },

  retro: {
    key: "retro",
    name: "Retro Arcade",
    tagline: "8-bit. Analog. Warm.",
    description:
      "Pixel type, chunky double borders, CRT purples and warm sunset oranges. Insert coin to trade.",
    colors: {
      bg: "#1A1528",
      bgElev: "#2A2142",
      fg: "#F4E9D6",
      muted: "#A99BC4",
      border: "#F4E9D6",
      accent: "#FF6B35",
      yes: "#FF6B35",
      no: "#4ECDC4",
      buttonText: "#FFFFFF",
      yesText: "#FFFFFF",
      noText: "#FFFFFF",
    },
    typography: {
      displayFont: VT323_STACK,
      bodyFont: VT323_STACK,
      monoFont: VT323_STACK,
    },
    motion: {
      easing: "steps(4, end)",
      durationBase: 160,
      microStyle: "playful",
    },
    layout: { density: "balanced", radius: 0, borderStyle: "heavy" },
    copyTone: { buttonLabels: ["PRESS YES 42¢", ">> YES <<", "[YES 42¢]"] },
  },

  brutalist: {
    key: "brutalist",
    name: "Brutalist Raw",
    tagline: "Concrete. Honest. Unyielding.",
    description:
      "Black ink on white paper. Courier. No rounding, no shadows, no apologies. Form follows function, loudly.",
    colors: {
      bg: "#FFFFFF",
      bgElev: "#FFFFFF",
      fg: "#000000",
      muted: "#555555",
      border: "#000000",
      accent: "#FF0000",
      yes: "#FF0000",
      no: "#000000",
      buttonText: "#FFFFFF",
      yesText: "#FFFFFF",
      noText: "#FFFFFF",
    },
    typography: {
      displayFont: COURIER_STACK,
      bodyFont: COURIER_STACK,
      monoFont: COURIER_STACK,
    },
    motion: {
      easing: "linear",
      durationBase: 80,
      microStyle: "subtle",
    },
    layout: { density: "dense", radius: 0, borderStyle: "heavy" },
    copyTone: { buttonLabels: ["YES. 42¢.", "BUY YES — 42¢", "YES 42"] },
  },
};

export const VIBE_LIST: Vibe[] = [
  VIBES.cyberpunk,
  VIBES.minimal,
  VIBES.degen,
  VIBES.zen,
  VIBES.retro,
  VIBES.brutalist,
];
