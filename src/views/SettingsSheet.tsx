import { useEffect, useState } from "react";
import { Icon } from "../design/icons";
import { Row, Segmented, Switch } from "../components/Controls";
import { Modal } from "../components/Modal";
import { api, type AppInfo } from "../lib/api";
import { ACCENTS, useSettings, type Density, type Motion, type ThemeMode } from "../lib/settings";
import { toast } from "../lib/ui";

/** Settings surface (a large sheet). Every control writes straight to the settings store. */
export function SettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const settings = useSettings((s) => s.settings);
  const resolved = useSettings((s) => s.resolved);
  const patch = useSettings((s) => s.patch);
  const reset = useSettings((s) => s.reset);
  const [info, setInfo] = useState<AppInfo | null>(null);

  useEffect(() => {
    if (open) void api.appInfo().then(setInfo, () => setInfo(null));
  }, [open]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Settings"
      icon={<Icon name="settings" size={18} />}
      variant="sheet"
      width={620}
      height="min(680px, calc(100vh - 48px))"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={() => { reset(); toast("Settings reset", { kind: "success" }); }}>
            Reset to defaults
          </button>
          <span className="spacer" />
          <button type="button" className="btn btn--primary" onClick={onClose}>Done</button>
        </>
      }
    >
      <div className="sheet-body">
        <div className="t-overline">Appearance</div>

        <Row title="Theme" hint={`Following the system right now: ${resolved}`}>
          <Segmented<ThemeMode>
            label="Theme"
            value={settings.theme}
            onChange={(theme) => patch({ theme })}
            options={[
              { value: "system", label: "System" },
              { value: "dark", label: "Dark" },
              { value: "light", label: "Light" },
            ]}
          />
        </Row>

        <Row title="Accent" hint="Tints buttons, focus rings, selection and the ambient light">
          <div className="swatches" role="group" aria-label="Accent colour">
            {ACCENTS.map((a) => (
              <button
                key={a.value}
                type="button"
                className="swatch"
                data-accent={a.value}
                aria-pressed={settings.accent === a.value}
                aria-label={a.label}
                data-tip={a.label}
                onClick={() => patch({ accent: a.value })}
              >
                <span className="swatch__dot" />
              </button>
            ))}
          </div>
        </Row>

        <Row title="Row density" hint="Comfortable 44 px rows, compact 30 px rows">
          <Segmented<Density>
            label="Row density"
            value={settings.density}
            onChange={(density) => patch({ density })}
            options={[
              { value: "comfortable", label: "Comfortable" },
              { value: "compact", label: "Compact" },
            ]}
          />
        </Row>

        <Row title="Liquid glass" hint="Turn off on remote desktops or weak GPUs (opaque fallback)">
          <Switch checked={settings.glass} onChange={(glass) => patch({ glass })} label="Liquid glass" />
        </Row>

        <Row title="Motion" hint="System follows the OS setting; Reduced stops loops and transitions">
          <Segmented<Motion>
            label="Motion"
            value={settings.motion}
            onChange={(motion) => patch({ motion })}
            options={[
              { value: "system", label: "System" },
              { value: "reduced", label: "Reduced" },
              { value: "full", label: "Full" },
            ]}
          />
        </Row>

        <div className="t-overline">About</div>
        <dl className="kv">
          <div className="kv__row"><dt>App</dt><dd>{info ? `${info.name} ${info.version}` : "…"}</dd></div>
          <div className="kv__row"><dt>Tauri</dt><dd>{info ? info.tauri : "…"}</dd></div>
          <div className="kv__row"><dt>Platform</dt><dd>{info ? `${info.os} · ${info.arch}` : "…"}</dd></div>
        </dl>
        <Row title="Documentation" hint="Opens in the system browser through the opener plugin">
          <button type="button" className="btn btn--sm" onClick={() => void api.openUrl("https://tauri.app").catch(() => toast("Could not open the link", { kind: "error" }))}>
            <Icon name="external" size={14} /> Tauri docs
          </button>
        </Row>
      </div>
    </Modal>
  );
}
