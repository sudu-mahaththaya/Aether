// Platform helpers: macOS has ⌘ where Windows and Linux have Ctrl.
// In CSS the OS is `[data-os]` (set in main.tsx).

export const IS_MAC = typeof navigator !== "undefined" && /Macintosh|Mac OS X/i.test(navigator.userAgent);
export const IS_WINDOWS = typeof navigator !== "undefined" && /Windows/i.test(navigator.userAgent);
export const IS_LINUX = typeof navigator !== "undefined" && !IS_MAC && !IS_WINDOWS && /Linux|X11/i.test(navigator.userAgent);

/** Mac modifier glyphs, in Apple's order (⌃ ⌥ ⇧ ⌘ before the key). */
const MAC_MODIFIERS: Record<string, string> = { Alt: "⌥", Shift: "⇧", Ctrl: "⌘" };
const MAC_ORDER = ["⌃", "⌥", "⇧", "⌘"];
const MAC_KEYS: Record<string, string[]> = { Del: ["⌘", "⌫"], Delete: ["⌘", "⌫"], F2: ["⌘", "I"], Enter: ["Return"] };

/**
 * A shortcut as the platform writes it: "Ctrl Shift M" → "⇧ ⌘ M" on a Mac, unchanged elsewhere.
 * Alternatives are separated by " / " ("Ctrl K / Ctrl F"), keys by spaces.
 */
export function keyLabel(combo: string): string {
  if (!IS_MAC) return combo;
  return combo
    .split(" / ")
    .map((alt) => {
      const keys = alt.split(" ").flatMap((k) => MAC_KEYS[k] ?? [MAC_MODIFIERS[k] ?? k]);
      const mods = [...new Set(keys.filter((k) => MAC_ORDER.includes(k)))].sort((a, b) => MAC_ORDER.indexOf(a) - MAC_ORDER.indexOf(b));
      return [...mods, ...keys.filter((k) => !MAC_ORDER.includes(k))].join(" ");
    })
    .join(" / ");
}

const CODE_KEYS: Record<string, string> = { Comma: ",", Period: ".", Slash: "/" };

/**
 * The key a shortcut means, lower-cased. On a Latin layout it's the letter the key types (so
 * AZERTY and Dvorak keep theirs); on a Russian, Greek or Armenian layout Ctrl+K types "л", and the
 * key's place on the keyboard gives the letter instead.
 */
export function shortcutKey(e: { key: string; code: string }): string {
  const k = e.key.toLowerCase();
  if (k.length !== 1 || /^[\x20-\x7e]$/.test(k)) return k;
  const m = /^(?:Key([A-Z])|Digit([0-9]))$/.exec(e.code);
  if (m) return (m[1] ?? m[2]).toLowerCase();
  return CODE_KEYS[e.code] ?? k;
}

/** Ctrl (⌘ on a Mac) is held for a shortcut. With Alt it's not one (AltGr arrives as Ctrl+Alt). */
export const shortcutCtrl = (e: { ctrlKey: boolean; metaKey: boolean; altKey: boolean }) => (e.ctrlKey || e.metaKey) && !e.altKey;
