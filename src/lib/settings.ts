// Appearance settings — theme, accent, density, glass and motion. Persisted in localStorage and
// applied to <html> as attributes/classes, exactly as design/tokens.css and base.css expect:
//
//   data-theme   dark | light
//   data-accent  prism | cyan | emerald | amber | rose | graphite
//   data-density comfortable | compact
//   .no-blur     liquid glass off (opaque fallback)
//   .reduce-motion  stop loops / transitions

import { create } from "zustand";

export type ThemeMode = "system" | "dark" | "light";
export type ResolvedTheme = "dark" | "light";
export type Accent = "prism" | "cyan" | "emerald" | "amber" | "rose" | "graphite";
export type Density = "comfortable" | "compact";
export type Motion = "system" | "reduced" | "full";

export interface Settings {
  theme: ThemeMode;
  accent: Accent;
  density: Density;
  /** Liquid glass materials on (off = opaque fallback, as on remote desktops). */
  glass: boolean;
  motion: Motion;
}

export const ACCENTS: { value: Accent; label: string }[] = [
  { value: "prism", label: "Prism" },
  { value: "cyan", label: "Cyan" },
  { value: "emerald", label: "Emerald" },
  { value: "amber", label: "Amber" },
  { value: "rose", label: "Rose" },
  { value: "graphite", label: "Graphite" },
];

const DEFAULTS: Settings = { theme: "system", accent: "prism", density: "comfortable", glass: true, motion: "system" };
const LS = "obsidian.settings";

function load(): Settings {
  try {
    const stored = JSON.parse(localStorage.getItem(LS) ?? "{}") as Partial<Settings>;
    return { ...DEFAULTS, ...stored };
  } catch {
    return DEFAULTS;
  }
}

const darkQuery = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode !== "system") return mode;
  return darkQuery?.matches ? "dark" : "light";
}

/** Writes the settings to <html>. Called on every change and once before the first render. */
export function applySettings(s: Settings) {
  const root = document.documentElement;
  root.dataset.theme = resolveTheme(s.theme);
  root.dataset.accent = s.accent;
  root.dataset.density = s.density;
  root.classList.toggle("no-blur", !s.glass);
  root.classList.toggle("reduce-motion", s.motion === "reduced");
}

interface SettingsState {
  settings: Settings;
  resolved: ResolvedTheme;
  patch: (p: Partial<Settings>) => void;
  reset: () => void;
}

export const useSettings = create<SettingsState>((set, get) => ({
  settings: load(),
  resolved: resolveTheme(load().theme),
  patch: (p) => {
    const settings = { ...get().settings, ...p };
    try {
      localStorage.setItem(LS, JSON.stringify(settings));
    } catch {
      /* storage unavailable */
    }
    applySettings(settings);
    set({ settings, resolved: resolveTheme(settings.theme) });
  },
  reset: () => {
    try {
      localStorage.removeItem(LS);
    } catch {
      /* storage unavailable */
    }
    applySettings(DEFAULTS);
    set({ settings: DEFAULTS, resolved: resolveTheme(DEFAULTS.theme) });
  },
}));

// Apply before React renders (main.tsx imports this module first) and follow the OS theme live.
applySettings(useSettings.getState().settings);
darkQuery?.addEventListener?.("change", () => {
  const { settings } = useSettings.getState();
  if (settings.theme === "system") {
    applySettings(settings);
    useSettings.setState({ resolved: resolveTheme("system") });
  }
});
