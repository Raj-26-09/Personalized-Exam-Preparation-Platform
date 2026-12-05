import React, { createContext, useContext, useEffect, useState } from "react";

export const PALETTES = {
  "yacht-club": {
    id: "yacht-club",
    category: "Academic & Editorial",
    name: "Yacht Club (Figma)",
    tagline: "Marine Teal & Saddle Rust (#245F73, #733E24, #BBBDBC, #F2F0EF)",
    colors: ["#245F73", "#733E24", "#BBBDBC", "#F2F0EF"],
    accentHex: "#245F73",
    accentLight: "#459dbd",
    secondaryHex: "#733E24",
    primaryHex: "#F2F0EF",
    mutedHex: "#BBBDBC",
    bgStyle: "radial-gradient(ellipse at 50% 0%, #0d2a33 0%, #080d12 60%, #1f100a 100%)",
    cardBg: "rgba(36, 95, 115, 0.2)",
    borderHex: "rgba(36, 95, 115, 0.5)",
    lampColor: "#245F73",
    badgeBg: "rgba(36, 95, 115, 0.35)",
    badgeText: "#64c4e3",
    badgeBorder: "rgba(36, 95, 115, 0.7)",
    revealColors: [
      [36, 95, 115],
      [115, 62, 36],
    ],
  },
  "pine-and-bordeaux": {
    id: "pine-and-bordeaux",
    category: "Academic & Editorial",
    name: "Pine & Bordeaux (Figma)",
    tagline: "Academic Prestige (#174D38, #4D1717, #CBCBCB, #F2F2F2)",
    colors: ["#174D38", "#4D1717", "#CBCBCB", "#F2F2F2"],
    accentHex: "#174D38",
    accentLight: "#2ecc71",
    secondaryHex: "#4D1717",
    primaryHex: "#F2F2F2",
    mutedHex: "#CBCBCB",
    bgStyle: "radial-gradient(ellipse at 50% 0%, #0d261c 0%, #08080a 60%, #1f0909 100%)",
    cardBg: "rgba(23, 77, 56, 0.2)",
    borderHex: "rgba(23, 77, 56, 0.5)",
    lampColor: "#174D38",
    badgeBg: "rgba(23, 77, 56, 0.4)",
    badgeText: "#6ee7b7",
    badgeBorder: "rgba(23, 77, 56, 0.8)",
    revealColors: [
      [23, 77, 56],
      [77, 23, 23],
    ],
  },
  "salt-and-pepper": {
    id: "salt-and-pepper",
    category: "Monochrome & Minimal",
    name: "Salt & Pepper",
    tagline: "Minimalist Monochrome (#FFFFFF, #D4D4D4, #B3B3B3, #2B2B2B)",
    colors: ["#FFFFFF", "#D4D4D4", "#B3B3B3", "#2B2B2B"],
    accentHex: "#D4D4D4",
    accentLight: "#FFFFFF",
    secondaryHex: "#2B2B2B",
    primaryHex: "#FFFFFF",
    mutedHex: "#B3B3B3",
    bgStyle: "radial-gradient(ellipse at 50% 0%, #1c1c1c 0%, #0c0c0c 60%, #000000 100%)",
    cardBg: "rgba(43, 43, 43, 0.35)",
    borderHex: "rgba(212, 212, 212, 0.3)",
    lampColor: "#D4D4D4",
    badgeBg: "rgba(212, 212, 212, 0.15)",
    badgeText: "#FFFFFF",
    badgeBorder: "rgba(212, 212, 212, 0.4)",
    revealColors: [
      [255, 255, 255],
      [212, 212, 212],
    ],
  },
  "nordic-azure": {
    id: "nordic-azure",
    category: "Modern SaaS",
    name: "Nordic Azure (Figma Curated)",
    tagline: "Silicon Valley Tech (#38BDF8, #3B82F6, #E2E8F0, #0F172A)",
    colors: ["#38BDF8", "#3B82F6", "#E2E8F0", "#0F172A"],
    accentHex: "#38BDF8",
    accentLight: "#38BDF8",
    secondaryHex: "#1E293B",
    primaryHex: "#FFFFFF",
    mutedHex: "#94A3B8",
    bgStyle: "radial-gradient(ellipse at 50% 0%, #0c1b2e 0%, #070b12 60%, #05070a 100%)",
    cardBg: "rgba(30, 41, 59, 0.35)",
    borderHex: "rgba(56, 189, 248, 0.3)",
    lampColor: "#38BDF8",
    badgeBg: "rgba(56, 189, 248, 0.15)",
    badgeText: "#38BDF8",
    badgeBorder: "rgba(56, 189, 248, 0.4)",
    revealColors: [
      [56, 189, 248],
      [30, 41, 59],
    ],
  },
  "cyan-aurora": {
    id: "cyan-aurora",
    category: "Modern SaaS",
    name: "Cyan Aurora (Linear Style)",
    tagline: "Cyber Dark & Electric Sky (#00F2FE, #4FACFE, #818CF8)",
    colors: ["#00F2FE", "#4FACFE", "#818CF8", "#09090B"],
    accentHex: "#00F2FE",
    accentLight: "#00F2FE",
    secondaryHex: "#18181B",
    primaryHex: "#00F2FE",
    mutedHex: "#94A3B8",
    bgStyle: "radial-gradient(ellipse at 50% 0%, #082035 0%, #060912 60%, #030407 100%)",
    cardBg: "rgba(24, 24, 27, 0.6)",
    borderHex: "rgba(0, 242, 254, 0.35)",
    lampColor: "#00F2FE",
    badgeBg: "rgba(0, 242, 254, 0.15)",
    badgeText: "#00F2FE",
    badgeBorder: "rgba(0, 242, 254, 0.4)",
    revealColors: [
      [0, 242, 254],
      [79, 172, 254],
    ],
  },
  "emerald-mint": {
    id: "emerald-mint",
    category: "Modern SaaS",
    name: "Emerald Mint (Supabase)",
    tagline: "Fresh Green & Deep Slate (#3ECF8E, #10B981, #6EE7B7)",
    colors: ["#3ECF8E", "#10B981", "#6EE7B7", "#0A1510"],
    accentHex: "#3ECF8E",
    accentLight: "#6EE7B7",
    secondaryHex: "#0A1510",
    primaryHex: "#FFFFFF",
    mutedHex: "#A7F3D0",
    bgStyle: "radial-gradient(ellipse at 50% 0%, #0c2b1d 0%, #07120c 60%, #040806 100%)",
    cardBg: "rgba(10, 21, 16, 0.6)",
    borderHex: "rgba(62, 207, 142, 0.35)",
    lampColor: "#3ECF8E",
    badgeBg: "rgba(62, 207, 142, 0.15)",
    badgeText: "#3ECF8E",
    badgeBorder: "rgba(62, 207, 142, 0.4)",
    revealColors: [
      [62, 207, 142],
      [16, 185, 129],
    ],
  },
  "electric-purple": {
    id: "electric-purple",
    category: "Vibrant & AI",
    name: "Neon Violet & Rose (Raycast)",
    tagline: "Deep Space & Neon Magenta (#A855F7, #EC4899, #F43F5E)",
    colors: ["#A855F7", "#EC4899", "#F43F5E", "#13091B"],
    accentHex: "#A855F7",
    accentLight: "#EC4899",
    secondaryHex: "#13091B",
    primaryHex: "#FFFFFF",
    mutedHex: "#E9D5FF",
    bgStyle: "radial-gradient(ellipse at 50% 0%, #2b0e38 0%, #110617 60%, #07020a 100%)",
    cardBg: "rgba(19, 9, 27, 0.6)",
    borderHex: "rgba(168, 85, 247, 0.35)",
    lampColor: "#A855F7",
    badgeBg: "rgba(168, 85, 247, 0.15)",
    badgeText: "#A855F7",
    badgeBorder: "rgba(168, 85, 247, 0.4)",
    revealColors: [
      [168, 85, 247],
      [236, 72, 153],
    ],
  },
  "champagne-gold": {
    id: "champagne-gold",
    category: "Academic & Editorial",
    name: "Champagne & Gold (Luxury)",
    tagline: "Warm Gold & Obsidian Bronze (#FDE047, #EAB308, #D4AF37)",
    colors: ["#FDE047", "#EAB308", "#D4AF37", "#1A160E"],
    accentHex: "#FDE047",
    accentLight: "#FDE047",
    secondaryHex: "#1A160E",
    primaryHex: "#FFFFFF",
    mutedHex: "#FEF08A",
    bgStyle: "radial-gradient(ellipse at 50% 0%, #2e2410 0%, #120e06 60%, #080603 100%)",
    cardBg: "rgba(26, 22, 14, 0.6)",
    borderHex: "rgba(253, 224, 71, 0.35)",
    lampColor: "#FDE047",
    badgeBg: "rgba(253, 224, 71, 0.15)",
    badgeText: "#FDE047",
    badgeBorder: "rgba(253, 224, 71, 0.4)",
    revealColors: [
      [253, 224, 71],
      [234, 179, 8],
    ],
  },
  "crimson-ember": {
    id: "crimson-ember",
    category: "Vibrant & AI",
    name: "Crimson Ember & Titanium",
    tagline: "High-Energy Red & Slate (#FF4D4D, #FF7849, #E2E8F0)",
    colors: ["#FF4D4D", "#FF7849", "#E2E8F0", "#180B0B"],
    accentHex: "#FF4D4D",
    accentLight: "#FF7849",
    secondaryHex: "#180B0B",
    primaryHex: "#FFFFFF",
    mutedHex: "#FECACA",
    bgStyle: "radial-gradient(ellipse at 50% 0%, #330c0c 0%, #120505 60%, #080202 100%)",
    cardBg: "rgba(24, 11, 11, 0.6)",
    borderHex: "rgba(255, 77, 77, 0.35)",
    lampColor: "#FF4D4D",
    badgeBg: "rgba(255, 77, 77, 0.15)",
    badgeText: "#FF4D4D",
    badgeBorder: "rgba(255, 77, 77, 0.4)",
    revealColors: [
      [255, 77, 77],
      [255, 120, 73],
    ],
  },
  "deep-ocean": {
    id: "deep-ocean",
    category: "Modern SaaS",
    name: "Deep Ocean & Marine Teal",
    tagline: "Calm Focus & Sapphire Teal (#06B6D4, #0284C7, #38BDF8)",
    colors: ["#06B6D4", "#0284C7", "#38BDF8", "#08141E"],
    accentHex: "#06B6D4",
    accentLight: "#38BDF8",
    secondaryHex: "#08141E",
    primaryHex: "#FFFFFF",
    mutedHex: "#A5F3FC",
    bgStyle: "radial-gradient(ellipse at 50% 0%, #0a2533 0%, #061118 60%, #02070a 100%)",
    cardBg: "rgba(8, 20, 30, 0.6)",
    borderHex: "rgba(6, 182, 212, 0.35)",
    lampColor: "#06B6D4",
    badgeBg: "rgba(6, 182, 212, 0.15)",
    badgeText: "#06B6D4",
    badgeBorder: "rgba(6, 182, 212, 0.4)",
    revealColors: [
      [6, 182, 212],
      [2, 132, 199],
    ],
  },
  "stealth-oled": {
    id: "stealth-oled",
    category: "Monochrome & Minimal",
    name: "Stealth OLED (Pure Black)",
    tagline: "Pure Pitch Dark & High-Contrast White (#FFFFFF, #71717A, #27272A)",
    colors: ["#FFFFFF", "#A1A1AA", "#27272A", "#000000"],
    accentHex: "#FFFFFF",
    accentLight: "#FFFFFF",
    secondaryHex: "#000000",
    primaryHex: "#FFFFFF",
    mutedHex: "#A1A1AA",
    bgStyle: "radial-gradient(ellipse at 50% 0%, #18181b 0%, #09090b 70%, #000000 100%)",
    cardBg: "rgba(18, 18, 20, 0.8)",
    borderHex: "rgba(255, 255, 255, 0.2)",
    lampColor: "#FFFFFF",
    badgeBg: "rgba(255, 255, 255, 0.1)",
    badgeText: "#FFFFFF",
    badgeBorder: "rgba(255, 255, 255, 0.3)",
    revealColors: [
      [255, 255, 255],
      [161, 161, 170],
    ],
  },
};

const STORAGE_KEY = "landing_palette_preview";

const PaletteContext = createContext({
  activePaletteId: "yacht-club",
  palette: PALETTES["yacht-club"],
  setPalette: () => {},
  setCustomPalette: () => {},
  availablePalettes: PALETTES,
});

export function PaletteProvider({ children }) {
  const [activePaletteId, setActivePaletteId] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) || "yacht-club";
  });
  const [customPalette, setCustomPaletteState] = useState(null);

  const currentPalettes = customPalette
    ? { ...PALETTES, custom: customPalette }
    : PALETTES;

  const palette = currentPalettes[activePaletteId] || currentPalettes["yacht-club"];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, activePaletteId);
    const root = document.documentElement;
    root.style.setProperty("--palette-primary", palette.primaryHex);
    root.style.setProperty("--palette-accent", palette.accentHex);
    root.style.setProperty("--palette-muted", palette.mutedHex);
    root.style.setProperty("--palette-secondary", palette.secondaryHex);
    root.style.setProperty("--palette-border", palette.borderHex);
    root.style.setProperty("--palette-card-bg", palette.cardBg);
    root.setAttribute("data-palette", activePaletteId);
  }, [activePaletteId, palette]);

  const setPalette = (id) => {
    if (currentPalettes[id]) {
      setActivePaletteId(id);
    }
  };

  const setCustomPalette = (c1, c2, c3, c4) => {
    const custom = {
      id: "custom",
      category: "Custom Input",
      name: "Custom Palette",
      tagline: `User Defined (${c1}, ${c2}, ${c3}, ${c4})`,
      colors: [c1, c2, c3, c4],
      accentHex: c1,
      accentLight: c1,
      secondaryHex: c4,
      primaryHex: c2,
      mutedHex: c3,
      bgStyle: `radial-gradient(ellipse at 50% 0%, ${c1}30 0%, #0a0a0f 60%, ${c4}30 100%)`,
      cardBg: "rgba(20, 20, 25, 0.6)",
      borderHex: `${c1}50`,
      lampColor: c1,
      badgeBg: `${c1}25`,
      badgeText: c1,
      badgeBorder: `${c1}60`,
      revealColors: [
        [255, 255, 255],
        [200, 200, 200],
      ],
    };
    setCustomPaletteState(custom);
    setActivePaletteId("custom");
  };

  return (
    <PaletteContext.Provider
      value={{
        activePaletteId,
        palette,
        setPalette,
        setCustomPalette,
        availablePalettes: currentPalettes,
      }}
    >
      {children}
    </PaletteContext.Provider>
  );
}

export function usePalette() {
  return useContext(PaletteContext);
}

export default PaletteContext;
