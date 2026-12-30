import { useEffect, useState } from "react";
import { api, type AppInfo } from "../lib/api";
import { ACCENTS, useSettings } from "../lib/settings";
import { attempt, toast } from "../lib/ui";
import { Icon } from "../design/icons";
import { openMenuAt } from "../components/MenuHost";
import { TextField } from "../components/Controls";

interface Props {
  onOpenSettings: () => void;
  onOpenGallery: () => void;
}

/** Landing page: shows the Rust bridge, feedback patterns and theming. Replace it with your app. */
export function Overview({ onOpenSettings, onOpenGallery }: Props) {
  return (
    <div className="grid2">
      <section className="card card--hero">
        <span className="hero__tile">
          <Icon name="bolt" size={26} strokeWidth={1.5} />
        </span>
        <div>
          <h2 className="t-heading">Universal Tauri 2 template</h2>
          <p className="card__text">
            React 19 + TypeScript on the front, Rust on the back, and the Obsidian Glass design system on top. Everything here is UI shell and
            wiring — add your own commands, views and data.
          </p>
          <div className="row-wrap">
            <button type="button" className="btn btn--primary" onClick={onOpenGallery}>
              <Icon name="grid" size={15} /> Browse components
            </button>
            <button type="button" className="btn" onClick={onOpenSettings}>
              <Icon name="settings" size={15} /> Appearance
            </button>
          </div>
        </div>
      </section>

      <RustBridge />
      <FeedbackCard />
      <ThemeCard />
    </div>
  );
}

/** Calls two Rust commands: `app_info` (no arguments) and `greet` (one argument, one result). */
function RustBridge() {
  const [name, setName] = useState("Rust");
  const [greeting, setGreeting] = useState<string | null>(null);
  const [info, setInfo] = useState<AppInfo | null>(null);
  const [busy, setBusy] = useState(false);

  const loadInfo = () => void attempt(api.appInfo(), "Could not read app info").then((r) => r && setInfo(r));
  useEffect(loadInfo, []);

  const greet = async () => {
    setBusy(true);
    const reply = await attempt(api.greet(name), "The Rust command failed");
    setBusy(false);
    if (reply) {
      setGreeting(reply);
      toast("Rust replied", { kind: "success", body: reply });
    }
  };

  return (
    <section className="card">
      <header className="card__head">
        <span className="card__icon"><Icon name="terminal" size={16} /></span>
        <h2 className="card__title">Rust bridge</h2>
        <button type="button" className="btn btn--sm btn--ghost" onClick={loadInfo}>
          <Icon name="refresh-url" size={14} /> Refresh
        </button>
      </header>
      <p className="card__text">
        Commands live in <code>src-tauri/src/main.rs</code>. Their TypeScript wrappers are in <code>src/lib/api.ts</code>.
      </p>
      <div className="withbtn">
        <TextField label="Your name" icon="user" value={name} onChange={setName} placeholder="Name to greet" onEnter={() => void greet()} />
        <button type="button" className="btn btn--primary" disabled={busy} onClick={() => void greet()}>
          {busy ? <Icon name="refresh-url" size={15} className="anim-spin" /> : <Icon name="play" size={15} />} Say hello
        </button>
      </div>
      {greeting && (
        <div className="result" role="status">
          <span className="result__icon"><Icon name="check" size={14} strokeWidth={2} /></span>
          <span className="t-mono">{greeting}</span>
        </div>
      )}
      <dl className="kv">
        <div className="kv__row"><dt>App</dt><dd>{info ? `${info.name} ${info.version}` : "…"}</dd></div>
        <div className="kv__row"><dt>Tauri</dt><dd>{info ? info.tauri : "…"}</dd></div>
        <div className="kv__row"><dt>Platform</dt><dd>{info ? `${info.os} · ${info.arch}` : "…"}</dd></div>
        <div className="kv__row"><dt>Build</dt><dd>{info ? (info.debug ? "debug" : "release") : "…"}</dd></div>
      </dl>
    </section>
  );
}

/** Toasts, menus and error handling — the shared feedback primitives. */
function FeedbackCard() {
  const openDemoMenu = (el: HTMLElement) =>
    openMenuAt(el, [
      { heading: "Actions" },
      { label: "New item", icon: "plus", kbd: "Ctrl N", onSelect: () => toast("New item", { kind: "info" }) },
      { label: "Rename", icon: "rename", kbd: "F2", onSelect: () => toast("Rename", { body: "Hook your dialog up here." }) },
      { separator: true },
      { label: "Delete", icon: "delete", danger: true, kbd: "Del", onSelect: () => toast("Deleted", { kind: "success", body: "Destructive entries sit last and turn red." }) },
    ]);

  return (
    <section className="card">
      <header className="card__head">
        <span className="card__icon"><Icon name="bell" size={16} /></span>
        <h2 className="card__title">Feedback</h2>
      </header>
      <p className="card__text">Toasts stack bottom-right. Menus are portaled and keyboard navigable. Failed calls become error toasts.</p>
      <div className="row-wrap">
        <button type="button" className="btn" onClick={() => toast("Heads up", { body: "An informational message.", action: { label: "Undo", run: () => toast("Undone", { kind: "success" }) } })}>
          <Icon name="info" size={15} /> Info toast
        </button>
        <button type="button" className="btn" onClick={() => toast("Saved", { kind: "success", body: "The item was stored." })}>
          <Icon name="check" size={15} /> Success toast
        </button>
        <button type="button" className="btn btn--danger" onClick={() => void attempt(Promise.reject(new Error("Example failure from the backend")), "Demo failed")}>
          <Icon name="warning" size={15} /> Error toast
        </button>
        <button type="button" className="btn" aria-haspopup="menu" onClick={(e) => openDemoMenu(e.currentTarget)}>
          <Icon name="more" size={15} /> Menu <Icon name="chevron-down" size={13} />
        </button>
      </div>
    </section>
  );
}

/** One-click theme, accents and density, all stored in localStorage (see src/lib/settings.ts). */
function ThemeCard() {
  const settings = useSettings((s) => s.settings);
  const resolved = useSettings((s) => s.resolved);
  const patch = useSettings((s) => s.patch);
  return (
    <section className="card">
      <header className="card__head">
        <span className="card__icon"><Icon name="moon" size={16} /></span>
        <h2 className="card__title">Theme</h2>
        <span className="badge badge--accent">{resolved}</span>
      </header>
      <p className="card__text">All colours come from tokens. Changing theme, accent or density rewrites attributes on the root element.</p>
      <div className="swatches" role="group" aria-label="Accent colour">
        {ACCENTS.map((a) => (
          <button
            key={a.value}
            type="button"
            className="swatch"
            data-accent={a.value}
            aria-pressed={settings.accent === a.value}
            data-tip={a.label}
            onClick={() => patch({ accent: a.value })}
          >
            <span className="swatch__dot" />
          </button>
        ))}
      </div>
      <div className="row-wrap">
        <button type="button" className="btn btn--sm" onClick={() => patch({ theme: resolved === "dark" ? "light" : "dark" })}>
          <Icon name={resolved === "dark" ? "sun" : "moon"} size={14} /> Switch to {resolved === "dark" ? "light" : "dark"}
        </button>
        <button type="button" className="btn btn--sm" onClick={() => patch({ density: settings.density === "compact" ? "comfortable" : "compact" })}>
          <Icon name={settings.density === "compact" ? "list" : "grid"} size={14} /> {settings.density === "compact" ? "Comfortable" : "Compact"} rows
        </button>
      </div>
    </section>
  );
}
