import { createRoot } from "react-dom/client";
// Settings first: it applies data-theme / data-accent / data-density to <html> before first render.
import "./lib/settings";
import "./design/fonts.css";
import "./design/tokens.css";
import "./design/base.css";
import "./design/components.css";
import "./styles/shell.css";
import "./styles/app.css";
import { App } from "./App";
import { IS_MAC, IS_WINDOWS } from "./lib/platform";

// Which corners windows have and how caption buttons are laid out (see styles/app.css).
document.documentElement.dataset.os = IS_MAC ? "mac" : IS_WINDOWS ? "windows" : "linux";

// The webview's own context menu (Back, Reload, Inspect…) is not the app's. Text fields and
// selected text keep it; everything else uses the app's own menus.
const NOT_TEXT = new Set(["button", "checkbox", "color", "file", "hidden", "image", "radio", "range", "reset", "submit"]);
function wantsWebMenu(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  const field = target.closest("input, textarea, [contenteditable]");
  if (field instanceof HTMLInputElement) return !NOT_TEXT.has(field.type);
  if (field instanceof HTMLTextAreaElement || (field instanceof HTMLElement && field.isContentEditable)) return true;
  const sel = window.getSelection();
  return !!sel && !sel.isCollapsed && sel.toString().trim() !== "" && sel.containsNode(target, true);
}
window.addEventListener("contextmenu", (e) => {
  if (import.meta.env.DEV && e.shiftKey) return; // Shift + right-click keeps Inspect in dev
  if (!wantsWebMenu(e.target)) e.preventDefault();
});

createRoot(document.getElementById("root")!).render(<App />);
