// UI-only state: floating menus, toasts, sidebar. Never talks to the backend.

import { create } from "zustand";
import type { IconName } from "../design/icons/names";

export type MenuEntry =
  | {
      label: string;
      icon?: IconName;
      kbd?: string;
      danger?: boolean;
      disabled?: boolean;
      checked?: boolean;
      onSelect?: () => void;
      submenu?: MenuEntry[];
    }
  | { separator: true }
  | { heading: string };

export interface MenuState {
  entries: MenuEntry[];
  x: number;
  y: number;
  /** Where the menu ends when it opens upwards: just above its button. */
  above?: number;
  minWidth?: number;
}

export type ToastKind = "info" | "success" | "error";
export interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  body?: string;
  action?: { label: string; run: () => void };
}

const LS = "obsidian.ui";

interface UiState {
  /** The sidebar as a narrow icon rail. */
  sidebarCollapsed: boolean;
  menu: (MenuState & { id: number }) | null;
  toasts: Toast[];

  openMenu: (m: MenuState) => void;
  closeMenu: () => void;
  toggleSidebar: () => void;
  dismissToast: (id: number) => void;
}

function loadCollapsed(): boolean {
  try {
    return JSON.parse(localStorage.getItem(LS) ?? "{}").sidebarCollapsed === true;
  } catch {
    return false;
  }
}

let nextMenuId = 0;
let toastSeq = 0;

export const useUi = create<UiState>((set, get) => ({
  sidebarCollapsed: loadCollapsed(),
  menu: null,
  toasts: [],

  openMenu: (menu) => set({ menu: { ...menu, id: ++nextMenuId } }),
  closeMenu: () => set({ menu: null }),
  toggleSidebar: () => {
    const sidebarCollapsed = !get().sidebarCollapsed;
    try {
      localStorage.setItem(LS, JSON.stringify({ sidebarCollapsed }));
    } catch {
      /* storage unavailable */
    }
    set({ sidebarCollapsed });
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((x) => x.id !== id) }),
}));

/** Show a toast in the bottom-right stack. The same message again replaces the one still showing. */
export function toast(title: string, opts: { kind?: ToastKind; body?: string; action?: Toast["action"]; ms?: number } = {}) {
  const id = ++toastSeq;
  const entry: Toast = { id, kind: opts.kind ?? "info", title, body: opts.body, action: opts.action };
  const same = (x: Toast) => !x.action && !entry.action && x.kind === entry.kind && x.title === title && x.body === entry.body;
  useUi.setState((s) => ({ toasts: [...s.toasts.filter((x) => !same(x)).slice(-3), entry] }));
  setTimeout(() => useUi.getState().dismissToast(id), opts.ms ?? (entry.kind === "error" ? 8000 : 4500));
  return id;
}

/** Run a backend call; failures become an error toast instead of an unhandled rejection. */
export async function attempt<T>(promise: Promise<T>, failTitle = "Something went wrong"): Promise<T | undefined> {
  try {
    return await promise;
  } catch (e) {
    toast(failTitle, { kind: "error", body: e instanceof Error ? e.message : String(e) });
    return undefined;
  }
}
