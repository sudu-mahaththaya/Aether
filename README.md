# Obsidian — Universal Tauri 2 + React template

A starting point for **any Rust native desktop app**: a Tauri 2 shell in Rust, a React 19 + TypeScript + Vite UI, and the
**Obsidian Glass** design system (dark/light themes, six accents, glass materials, motion, 136 icons, 20+ components).
It is extracted from the MIT-licensed [Prism Download Manager](https://github.com/FortoGraphy/prism-download-manager)
with all download-manager business logic removed and replaced by two tiny example commands.

The sample app is called **Obsidian** — rename it to anything (see [Renaming](#renaming)).

```
┌──────────────┐┌──────────────────────────────────────────────┐
│  glass       ││ title bar (drag region)        –  □  ×       │
│  sidebar     ││ Page title + subtitle            [tools]    │
│              ││ ──────────────────────────────────────────── │
│  Overview    ││  content sheet (scrolls)                    │
│  Components  ││                                             │
│              ││                                             │
│  [Rust ●] 🌙 ⚙││ ─────────────────────────────────────────── │
└──────────────┘└─ glass status bar ──────────────────────────┘
```

## Requirements

- Node.js 20+ and npm
- Rust 1.80+ (`rustup`)
- Tauri system dependencies — see <https://tauri.app/start/prerequisites/>:
  - **Linux**: `webkit2gtk-4.1`, `libsoup-3.0`, `gtk3`, `librsvg2`, a C compiler (Debian/Ubuntu: `libwebkit2gtk-4.1-dev build-essential libssl-dev libayatana-appindicator3-dev librsvg2-dev libsoup-3.0-dev`)
  - **Windows**: WebView2 (preinstalled on Windows 10/11) + MSVC build tools
  - **macOS**: Xcode Command Line Tools

## Platforms

| Platform | State | How |
|---|---|---|
| Linux x64 | Built | `npm run tauri build -- --bundles deb` writes `src-tauri/target/release/bundle/deb/Obsidian_0.1.0_amd64.deb` and the binary `src-tauri/target/release/obsidian` |
| Windows x64 | Source supports it; build on Windows | Install MSVC build tools, then `npm run tauri build` (NSIS installer / MSI). WebView2 is preinstalled on Windows 10/11. |
| macOS | Source supports it; build on macOS | `npm run tauri build` (`.app` / `.dmg`) |
| Android | Tauri mobile; build on a machine with Android SDK, NDK, and JDK 17+ | `npm run tauri android init` then `npm run tauri android build --apk` |
| iOS | Tauri mobile; needs macOS with Xcode | `npm run tauri ios init` then `npm run tauri ios build` |

The Tauri CLI needs the NPM and Rust packages on the same minor version. `package.json` uses
`@tauri-apps/api` and `@tauri-apps/cli` 2.13.0 to match the Rust `tauri` 2.13.1 crate; update both
sides together.

Only the Linux build was made here. No Windows, macOS, Android, or iOS build was made or tested on
this Linux machine.

## Quick start

```bash
npm install
npm run tauri dev      # run the desktop app with hot reload
npm run build          # typecheck + build the frontend only (to dist/)
npm run tauri build    # build installers (deb/rpm/AppImage, NSIS/MSI, .app/.dmg)
```

The frontend alone also runs in a browser (`npm run dev` → <http://localhost:1420>). Outside Tauri, `src/lib/api.ts` mocks the
Rust commands and the window buttons are no-ops, so you can work on the UI without compiling Rust.

## Renaming

Search and replace these names for a new app:

| Where | Field |
|---|---|
| `package.json` | `name` |
| `src-tauri/Cargo.toml` | `[package] name`, `[[bin]] name` |
| `src-tauri/tauri.conf.json` | `productName`, `mainBinaryName`, `identifier` (use your own reverse-DNS id), `app.windows[0].title` |
| `index.html` | `<title>` |
| `src/views/Shell.tsx` | the brand name in the sidebar (`Obsidian`) |
| `src/lib/api.ts` | the browser-preview `name`/`version` in `appInfo` and `greet` |
| `src/views/SettingsSheet.tsx` | the "Tauri docs" link (optional) |
| `src-tauri/icons/` | replace with your own icons (`npm run tauri icon path/to/icon.png`), keep the file names from `tauri.conf.json` |

## Project structure

```
├─ index.html                  root HTML (theme attributes are set here and by settings.ts)
├─ package.json / vite.config.ts / tsconfig.json
├─ src/
│  ├─ main.tsx                 entry: applies settings, imports CSS, mounts <App/>
│  ├─ App.tsx                  MotionConfig + shell + settings sheet + overlay hosts
│  ├─ lib/
│  │  ├─ api.ts                typed wrappers around Rust commands (and browser fallbacks)
│  │  ├─ settings.ts           theme / accent / density / glass / motion — persisted, applied to <html>
│  │  ├─ ui.ts                 zustand: toasts, menus, sidebar; toast() and attempt() helpers
│  │  ├─ platform.ts           OS detection, shortcut labels (⌘ vs Ctrl)
│  │  └─ win.ts                window controls (show / close / minimize / maximize / resize)
│  ├─ design/
│  │  ├─ tokens.css            ALL design tokens: colour, type, spacing, radii, elevation, glass, motion
│  │  ├─ base.css              reset, typography utilities, focus, scrollbars, glass materials, progress, motion
│  │  ├─ components.css        reference component classes (.btn, .input, .badge, .switch, .segmented, .menu…)
│  │  ├─ fonts.css + fonts/    Inter Variable + JetBrains Mono Variable (self-hosted, OFL)
│  │  └─ icons/                136 icons: <Icon name="…" />, IconName, ICON_NAMES, ICON_GROUPS
│  ├─ components/
│  │  ├─ Controls.tsx          Switch, Checkbox, Segmented, Select, TextField, Stepper, Row, Field, TextArea, Progress
│  │  ├─ Modal.tsx             dialog + sheet (scrim, Esc, focus trap, portal)
│  │  ├─ ToastHost.tsx         bottom-right toast stack
│  │  ├─ TooltipHost.tsx       one delegated tooltip: any element with data-tip / data-kbd
│  │  ├─ MenuHost.tsx          portaled, keyboard-navigable menu: openMenuAt(element, entries)
│  │  ├─ IconButton.tsx        icon-only button with accessible name + tooltip
│  │  └─ LogoMark.tsx          placeholder logo mark + brand tile
│  ├─ styles/
│  │  ├─ shell.css             layout helpers, modal/toast/menu layers, secondary-window frame, window shape
│  │  └─ app.css               main window layout (sidebar, sheet, title bar, status bar) + demo card styles
│  └─ views/
│     ├─ Shell.tsx             main window shell: sidebar, title bar, page header, status bar
│     ├─ Overview.tsx          landing page: Rust bridge, toasts/menus, theme switcher
│     ├─ Gallery.tsx           every component on one page
│     └─ SettingsSheet.tsx     appearance settings sheet
└─ src-tauri/
   ├─ Cargo.toml / build.rs
   ├─ tauri.conf.json          app window, CSP, icons, bundle settings
   ├─ capabilities/default.json  permissions the frontend may use
   ├─ icons/                   app icons (placeholder from the Prism project)
   └─ src/main.rs              two example commands: app_info, greet
```

## What is in the box

**Design system (`src/design/`)**
- `data-theme="dark|light"` on `<html>`; `data-accent="prism|cyan|emerald|amber|rose|graphite"`; `data-density="comfortable|compact"`.
- Glass materials: `.glass`, `.glass-strong`, `.glass-subtle` with `.blur-sm/-md/-lg/-xl` and `.edge-top/-bottom/-right/-none`; `.solid`, `.solid-raised`, `.canvas`.
- Fallbacks: `class="no-blur"` on `<html>` (liquid glass off), `prefers-reduced-motion`, `prefers-reduced-transparency`, `class="reduce-motion"`, `class="lightweight"`.
- Utilities: `.t-display .t-title .t-heading .t-body .t-body-lg .t-small .t-caption .t-overline .t-mono .tnum .truncate`, `.text-*`, `.sr-only`, `.drag-region`, `.no-drag`.
- Motion tokens and keyframes: `prism-shimmer`, `prism-indeterminate`, `prism-pulse`, `prism-pop-in`, `prism-fade-in`, `prism-spin`.
- 136 original icons on a 24 px grid: `<Icon name="settings" size={16} />`.

**Components (`src/components/`)**
- Buttons: `.btn` + `--primary`, `--ghost`, `--danger`, `--danger-solid`, `--sm`, `--lg`, `--icon`; toolbar buttons `.tb-btn`.
- Inputs: `TextField`, `TextArea`, `Select`, `Switch`, `Checkbox`, `Segmented`, `Stepper`, `Slider`, `Progress`.
- Overlays: `Modal` (dialog / sheet), `openMenuAt()` context & dropdown menus, `toast()`, `TooltipHost` (`data-tip`, `data-kbd`).
- Shell: `Shell` (sidebar with icon rail, custom title bar with caption buttons, page header, glass status bar).

**Rust bridge (`src-tauri/src/main.rs` + `src/lib/api.ts`)**
- `app_info()` → typed `AppInfo` (name, version, Tauri version, OS, arch, debug).
- `greet(name)` → string. Shows the argument/return pattern and how the UI shows errors as toasts via `attempt()`.
- `tauri-plugin-opener` is wired for opening links/files in the system browser (`api.openUrl`).

### Adding a Rust command

1. In `src-tauri/src/main.rs`:

   ```rust
   #[tauri::command]
   fn item_count() -> Result<usize, String> {
       Ok(42)
   }
   ```

   and add `item_count` to `tauri::generate_handler![app_info, greet, item_count]`.

2. In `src/lib/api.ts`:

   ```ts
   itemCount: () => invoke<number>("item_count"),
   ```

   (Commands that take arguments receive them as one object: `invoke("greet", { name })` for `fn greet(name: &str)`.)

3. Call it from a view: `const n = await attempt(api.itemCount(), "Could not count items");` — a rejected command shows an
   error toast with the message, instead of an unhandled rejection.

If you add another Tauri plugin, add its crate to `src-tauri/Cargo.toml`, register it with `.plugin(...)` in `main()`, add the
matching permission in `src-tauri/capabilities/default.json`, and add the npm package to `package.json`.

### Adding a view

Add an entry to `NAV` in `src/views/Shell.tsx` (and the `ViewId` union) and render it in the `view === … ? … : …` line. Views
live in `src/views/`; they get the full content sheet area and scroll on their own.

### Secondary windows

`styles/shell.css` includes the `.wframe`, `.wtitle`, `.wbody` frame for undecorated extra windows (a floating dialog window,
mini player, picker…). Create another window in Rust (`WebviewWindowBuilder`), give it its own route, and wrap its content in
`.wframe.glass-strong` with a `.wtitle` drag region. Add its label to `capabilities/default.json`'s `windows` if it needs the
same permissions.

## Notes

- **Persistence**: appearance settings and sidebar state live in `localStorage` for simplicity. Swap `src/lib/settings.ts`
  for a Rust command or a crate (SQLite, JSON file…) when the app needs real storage.
- **Window**: the main window is undecorated, transparent and starts hidden (`src-tauri/tauri.conf.json`); `Shell` shows it
  after the first paint and toggles square corners when maximized. On Linux some compositors do not draw shadows for
  undecorated windows; the 1 px inner border (`.win::after`) keeps the edge visible.
- **Not included** (on purpose): Prism's download engine, torrent/video/grabber logic, browser extension, tray icon,
  auto-updater, database, i18n/locales, and tests. Add what your app needs.
- **Licences**: code and design system come from Prism Download Manager (MIT, see `LICENSE` of
  <https://github.com/FortoGraphy/prism-download-manager>). Fonts are Inter and JetBrains Mono under the SIL Open Font
  License 1.1 (`src/design/fonts/OFL-*.txt`). The placeholder logo and app icons are from the Prism project — replace them
  with your own branding.
