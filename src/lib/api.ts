// Thin wrapper around the Rust side. Every command in `src-tauri/src/main.rs` gets one function
// here so views never import Tauri APIs directly. All functions are safe outside Tauri (browser
// preview): they fall back to plain web behaviour or reject.

export const inTauri = typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

export interface AppInfo {
  name: string;
  version: string;
  tauri: string;
  os: string;
  arch: string;
  debug: boolean;
}

export const api = {
  /** `#[tauri::command] fn app_info` */
  appInfo: async (): Promise<AppInfo> => {
    if (!inTauri) {
      return { name: "Obsidian", version: "0.1.0", tauri: "— (browser preview)", os: navigator.platform || "web", arch: "—", debug: import.meta.env.DEV };
    }
    const { invoke } = await import("@tauri-apps/api/core");
    return invoke<AppInfo>("app_info");
  },

  /** `#[tauri::command] fn greet` — example of a command with an argument and a return value. */
  greet: async (name: string): Promise<string> => {
    if (!inTauri) return `Hello, ${name.trim() || "world"}! (browser preview)`;
    const { invoke } = await import("@tauri-apps/api/core");
    return invoke<string>("greet", { name });
  },

  /** Opens an external link in the system browser (plugin-opener). */
  openUrl: async (url: string): Promise<void> => {
    if (!inTauri) {
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    const { openUrl } = await import("@tauri-apps/plugin-opener");
    await openUrl(url);
  },
};
