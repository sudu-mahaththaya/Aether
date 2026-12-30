// Current-window controls. All are no-ops outside Tauri (browser preview).

import { inTauri } from "./api";

async function current() {
  if (!inTauri) return null;
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  return getCurrentWindow();
}

export const win = {
  /** Shows and focuses this window (the main window starts hidden, see tauri.conf.json). */
  show: async () => {
    const w = await current();
    if (w) {
      await w.show();
      await w.setFocus();
    }
  },
  close: async () => {
    const w = await current();
    if (!w) return;
    if (w.label === "main") await w.close();
    else await w.destroy();
  },
  minimize: async () => (await current())?.minimize(),
  toggleMaximize: async () => (await current())?.toggleMaximize(),
  isMaximized: async () => (await (await current())?.isMaximized()) ?? false,
  onResized: async (cb: () => void) => (await current())?.onResized(cb),
};

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
