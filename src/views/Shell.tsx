import { useEffect, useState } from "react";
import { Icon, type IconName } from "../design/icons";
import { BrandTile } from "../components/LogoMark";
import { IconButton } from "../components/IconButton";
import { api, inTauri } from "../lib/api";
import { useSettings } from "../lib/settings";
import { useUi } from "../lib/ui";
import { win } from "../lib/win";
import { Gallery } from "./Gallery";
import { Overview } from "./Overview";

export type ViewId = "overview" | "gallery";

const NAV: { id: ViewId; label: string; icon: IconName; title: string; sub: string }[] = [
  { id: "overview", label: "Overview", icon: "activity", title: "Overview", sub: "A starting point for any Rust desktop app" },
  { id: "gallery", label: "Components", icon: "grid", title: "Components", sub: "Buttons, inputs, overlays and feedback" },
];

interface Props {
  view: ViewId;
  onView: (v: ViewId) => void;
  onOpenSettings: () => void;
}

/** Main window: glass sidebar on the ambient canvas + solid content sheet. */
export function Shell({ view, onView, onOpenSettings }: Props) {
  const rail = useUi((s) => s.sidebarCollapsed);
  const toggleSidebar = useUi((s) => s.toggleSidebar);
  const [maximized, setMaximized] = useState(false);
  const current = NAV.find((n) => n.id === view) ?? NAV[0];

  // The window starts hidden (tauri.conf.json) and is shown after the first paint, so there is
  // no white flash and no layout jump. The timer covers webviews that pause animation frames
  // while the window is hidden.
  useEffect(() => {
    let shown = false;
    const show = () => {
      if (shown) return;
      shown = true;
      void win.show();
    };
    const frame = requestAnimationFrame(() => requestAnimationFrame(show));
    const timer = window.setTimeout(show, 120);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, []);

  // Rounded corners while floating, square while maximized / fullscreen (see styles/shell.css).
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => void win.isMaximized().then((m) => {
      setMaximized(m);
      root.toggleAttribute("data-maximized", m);
    });
    sync();
    let off: (() => void) | undefined;
    void win.onResized(sync).then((u) => (off = u));
    return () => off?.();
  }, []);

  // Ctrl+, opens Settings from anywhere in the main window.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key === ",") {
        e.preventDefault();
        onOpenSettings();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpenSettings]);

  return (
    <div className={rail ? "win canvas win--rail" : "win canvas"}>
      <aside className="sidebar glass" aria-label="Navigation" data-collapsed={rail || undefined}>
        <div className="brand" data-tauri-drag-region>
          <BrandTile size={28} />
          <span className="brand__name" data-tauri-drag-region>
            Obsidian
          </span>
          <button
            type="button"
            className="tb-btn"
            aria-label={rail ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!rail}
            data-tip={rail ? "Expand sidebar" : "Collapse sidebar"}
            data-kbd="Ctrl B"
            onClick={toggleSidebar}
          >
            <Icon name="sidebar" size={16} />
          </button>
        </div>
        <nav className="nav">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              className="side-item"
              aria-current={n.id === view ? "true" : undefined}
              aria-label={rail ? n.label : undefined}
              data-tip={rail ? n.label : undefined}
              onClick={() => onView(n.id)}
            >
              <Icon name={n.icon} size={16} />
              <span className="side-item__label">{n.label}</span>
            </button>
          ))}
        </nav>
        <SideFooter onOpenSettings={onOpenSettings} />
      </aside>

      <main className="sheet">
        <header className="titlebar" data-tauri-drag-region>
          <span className="titlebar__crumb" data-tauri-drag-region>
            {current.label}
          </span>
          <span className="spacer" data-tauri-drag-region />
          <div className="caption">
            <button type="button" className="caption__btn" aria-label="Minimize" onClick={() => void win.minimize()}>
              <Icon name="minimize" size={16} strokeWidth={1.25} />
            </button>
            <button type="button" className="caption__btn" aria-label={maximized ? "Restore" : "Maximize"} onClick={() => void win.toggleMaximize()}>
              <Icon name={maximized ? "restore" : "maximize"} size={16} strokeWidth={1.25} />
            </button>
            <button type="button" className="caption__btn caption__btn--close" aria-label="Close" onClick={() => void win.close()}>
              <Icon name="close" size={16} strokeWidth={1.4} />
            </button>
          </div>
        </header>

        <div className="titlerow">
          <div className="titlerow__text">
            <h1>{current.title}</h1>
            <div className="sub">{current.sub}</div>
          </div>
          <div className="titlerow__tools">
            <ThemeToggle />
            <IconButton variant="button" icon="settings" size={16} label="Settings" kbd="Ctrl ," onClick={onOpenSettings} />
          </div>
        </div>

        <div className="page" key={view}>
          {view === "overview" ? <Overview onOpenSettings={onOpenSettings} onOpenGallery={() => onView("gallery")} /> : <Gallery />}
        </div>

        <StatusBar />
      </main>
    </div>
  );
}

/** Light/dark quick toggle (the full theme choice is in Settings). */
function ThemeToggle() {
  const resolved = useSettings((s) => s.resolved);
  const patch = useSettings((s) => s.patch);
  return (
    <IconButton
      variant="button"
      icon={resolved === "dark" ? "moon" : "sun"}
      size={16}
      label={resolved === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => patch({ theme: resolved === "dark" ? "light" : "dark" })}
    />
  );
}

function SideFooter({ onOpenSettings }: { onOpenSettings: () => void }) {
  const rail = useUi((s) => s.sidebarCollapsed);
  const resolved = useSettings((s) => s.resolved);
  const patch = useSettings((s) => s.patch);
  return (
    <div className="side-foot">
      <span className="side-foot__status" aria-label={rail ? "Rust bridge" : undefined} data-tip={inTauri ? "Commands run in the Rust process" : "Browser preview: commands are mocked"}>
        <Icon name={inTauri ? "bolt" : "monitor"} size={15} />
        <span className="ellipsis">
          {inTauri ? <span className="text-success">Rust connected</span> : <span className="text-warning">Browser preview</span>}
        </span>
      </span>
      <button
        type="button"
        className="tb-btn"
        aria-label="Toggle theme"
        data-tip={resolved === "dark" ? "Theme: dark" : "Theme: light"}
        onClick={() => patch({ theme: resolved === "dark" ? "light" : "dark" })}
      >
        <Icon name={resolved === "dark" ? "moon" : "sun"} size={16} />
      </button>
      <button type="button" className="tb-btn" aria-label="Settings" data-tip="Settings" data-kbd="Ctrl ," onClick={onOpenSettings}>
        <Icon name="settings" size={16} />
      </button>
    </div>
  );
}

/** Glass status bar along the bottom of the sheet. Put live app state here. */
function StatusBar() {
  const [version, setVersion] = useState("");
  useEffect(() => {
    void api.appInfo().then((i) => setVersion(i.version), () => setVersion(""));
  }, []);
  return (
    <footer className="statusbar glass blur-md edge-top">
      <span className="sb">
        <span className="status-dot" style={{ color: "var(--success)" }} />
        Ready
      </span>
      <span className="sb sb--left">Drop your own status items here</span>
      <span className="spacer" />
      {version && <span className="sb">v{version}</span>}
    </footer>
  );
}
