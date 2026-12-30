import { useState } from "react";
import { Icon, type IconName } from "../design/icons";
import { Checkbox, Field, Progress, Row, Segmented, Select, Stepper, Switch, TextArea, TextField } from "../components/Controls";
import { Modal } from "../components/Modal";
import { openMenuAt } from "../components/MenuHost";
import { toast } from "../lib/ui";

/** Gallery of the template's building blocks. Copy from here into your own views. */
export function Gallery() {
  const [text, setText] = useState("hello@example.com");
  const [select, setSelect] = useState("alpha");
  const [checked, setChecked] = useState(true);
  const [mixed, setMixed] = useState(false);
  const [on, setOn] = useState(true);
  const [seg, setSeg] = useState("all");
  const [count, setCount] = useState(3);
  const [volume, setVolume] = useState(0.6);
  const [slider, setSlider] = useState(40);
  const [dialog, setDialog] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [note, setNote] = useState("");

  return (
    <div className="stack">
      <section className="card">
        <h2 className="card__title">Buttons</h2>
        <div className="row-wrap">
          <button type="button" className="btn btn--primary"><Icon name="plus" size={15} /> Primary</button>
          <button type="button" className="btn">Default</button>
          <button type="button" className="btn btn--ghost">Ghost</button>
          <button type="button" className="btn btn--danger"><Icon name="delete" size={15} /> Danger</button>
          <button type="button" className="btn btn--danger-solid">Delete all</button>
          <button type="button" className="btn btn--sm">Small</button>
          <button type="button" className="btn btn--lg">Large</button>
          <button type="button" className="btn btn--icon" aria-label="Settings" data-tip="Icon button"><Icon name="settings" size={16} /></button>
          <button type="button" className="btn" disabled>Disabled</button>
          <button type="button" className="btn" aria-haspopup="menu" onClick={(e) => openMenuAt(e.currentTarget, [
            { heading: "Dropdown" },
            { label: "Duplicate", icon: "copy", kbd: "Ctrl D", onSelect: () => toast("Duplicated") },
            { label: "Export…", icon: "export", onSelect: () => toast("Exported") },
            { separator: true },
            { label: "Delete", icon: "delete", danger: true, onSelect: () => toast("Deleted", { kind: "error", body: "This one is destructive." }) },
          ])}>
            Menu <Icon name="chevron-down" size={13} />
          </button>
        </div>
      </section>

      <div className="grid2">
        <section className="card">
          <h2 className="card__title">Inputs</h2>
          <div className="stack-sm">
            <Field label="Email" hint="Shown on blur or Enter">
              <TextField label="Email" icon="bell" value={text} onChange={setText} onCommit={(v) => toast("Saved", { body: v })} placeholder="you@example.com" />
            </Field>
            <Field label="Environment">
              <Select
                label="Environment"
                value={select}
                onChange={setSelect}
                options={[
                  { value: "alpha", label: "Alpha", icon: "bolt" },
                  { value: "beta", label: "Beta", icon: "prism" },
                  { value: "stable", label: "Stable", icon: "shield" },
                ]}
              />
            </Field>
            <Field label="Notes">
              <TextArea label="Notes" value={note} onChange={setNote} placeholder="Multi-line text…" rows={2} />
            </Field>
            <Field label="Invalid">
              <TextField label="Invalid example" value="not-an-email" invalid icon="warning" />
            </Field>
          </div>
        </section>

        <section className="card">
          <h2 className="card__title">Selection</h2>
          <Row title="Checkbox" hint="With a clickable label">
            <Checkbox checked={checked} onChange={setChecked}>Enable feature</Checkbox>
          </Row>
          <Row title="Indeterminate">
            <Checkbox checked={mixed} indeterminate={!mixed} onChange={setMixed} label="Mixed state" />
          </Row>
          <Row title="Switch" hint="Spring-eased knob">
            <Switch checked={on} onChange={setOn} label="Enable notifications" />
          </Row>
          <Row title="Segmented" hint="Tab-like filter with counts">
            <Segmented
              label="Filter"
              value={seg}
              onChange={setSeg}
              options={[
                { value: "all", label: "All", count: 12 },
                { value: "open", label: "Open", count: 4 },
                { value: "done", label: "Done", count: 8 },
              ]}
            />
          </Row>
          <Row title="Stepper">
            <Stepper value={count} onChange={setCount} min={1} max={10} label="Count" />
          </Row>
          <Row title="Slider">
            <input
              type="range"
              className="slider"
              aria-label="Volume"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              style={{ ["--pct" as string]: `${volume * 100}%` }}
              onChange={(e) => setVolume(Number(e.target.value))}
            />
          </Row>
        </section>

        <section className="card">
          <h2 className="card__title">Badges, tiles and status</h2>
          <div className="row-wrap">
            <span className="badge">Neutral</span>
            <span className="badge badge--accent"><Icon name="bolt" size={12} /> Accent</span>
            <span className="badge badge--success"><Icon name="status-completed" size={12} /> Done</span>
            <span className="badge badge--warning"><Icon name="status-paused" size={12} /> Paused</span>
            <span className="badge badge--danger"><Icon name="status-error" size={12} /> Failed</span>
            <span className="badge badge--info">Info</span>
            <span className="badge badge--outline">Outline</span>
            <span className="count">42</span>
          </div>
          <div className="row-wrap">
            <span className="sb"><span className="status-dot status-dot--live" style={{ color: "var(--accent)" }} /> Live</span>
            <span className="sb"><Icon name="clock" size={13} /> 2 minutes left</span>
            <span className="kbd">Ctrl</span>
            <span className="kbd">K</span>
          </div>
          <div className="row-wrap">
            {(["file-video", "file-audio", "file-image", "file-archive", "file-document", "file-code"] as IconName[]).map((name, i) => (
              <span key={name} className="file-tile" style={{ ["--tint" as string]: `var(--type-${["video", "audio", "image", "archive", "document", "document"][i]})` }}>
                <Icon name={name} size={16} />
              </span>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 className="card__title">Progress</h2>
          <div className="stack-sm">
            <Progress value={slider / 100} state="active" label="Active progress" />
            <Progress value={0.45} state="paused" label="Paused progress" />
            <Progress value={0.3} state="queued" label="Queued progress" />
            <Progress value={1} state="completed" label="Completed progress" />
            <Progress value={0.7} state="error" label="Failed progress" />
            <Progress value={0} state="indeterminate" label="Indeterminate progress" />
            <div className="withbtn">
              <input
                type="range"
                className="slider"
                aria-label="Progress value"
                min={0}
                max={100}
                value={slider}
                style={{ ["--pct" as string]: `${slider}%` }}
                onChange={(e) => setSlider(Number(e.target.value))}
              />
              <span className="tnum muted">{slider}%</span>
            </div>
          </div>
        </section>
      </div>

      <section className="card">
        <h2 className="card__title">Typography</h2>
        <div className="type-sample">
          <div className="t-overline">Overline caption</div>
          <div className="t-title">Page title · 20 px semibold</div>
          <div className="t-heading">Heading · 16 px semibold</div>
          <div className="t-body">Body · 13 px regular. The default size for rows, buttons, menus and inputs.</div>
          <div className="t-small text-secondary">Small · 12 px. Secondary row text, table headers, tooltips.</div>
          <div className="t-caption text-tertiary">Caption · 11 px. Status bar, badges, counts.</div>
          <div className="t-mono">mono / path/to/file.rs:42 — 1 048 576 bytes</div>
        </div>
      </section>

      <section className="card">
        <h2 className="card__title">Overlays</h2>
        <p className="card__text">Dialogs and sheets are glass panels over a scrim. Esc, a scrim click and focus trapping come built in.</p>
        <div className="row-wrap">
          <button type="button" className="btn btn--primary" onClick={() => setDialog(true)}>Open dialog</button>
          <button type="button" className="btn" onClick={() => setSheet(true)}>Open sheet</button>
        </div>
      </section>

      <Modal
        open={dialog}
        onClose={() => setDialog(false)}
        title="Rename project"
        icon={<Icon name="rename" size={18} />}
        width={420}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setDialog(false)}>Cancel</button>
            <span className="spacer" />
            <button type="button" className="btn btn--primary" onClick={() => { setDialog(false); toast("Renamed", { kind: "success" }); }}>Save</button>
          </>
        }
      >
        <Field label="Project name" hint="Shown in the sidebar and window title.">
          <TextField label="Project name" value={note || "Untitled"} onChange={setNote} autoFocus />
        </Field>
        <p className="dialog-text">A small form dialog. The footer holds secondary actions on the left and the primary action on the right.</p>
      </Modal>

      <Modal
        open={sheet}
        onClose={() => setSheet(false)}
        title="Example sheet"
        icon={<Icon name="options" size={18} />}
        variant="sheet"
        width={560}
        height="min(520px, calc(100vh - 48px))"
        footer={<button type="button" className="btn" onClick={() => setSheet(false)}>Close</button>}
      >
        <div className="sheet-body">
          <p className="dialog-text">A large surface for settings, wizards or detail panes. The header and footer stay fixed; the body scrolls.</p>
          <Row title="A setting row" hint="Title, hint and control in one line">
            <Switch checked={on} onChange={setOn} label="Example switch" />
          </Row>
          <Row title="Another row">
            <button type="button" className="btn btn--sm" onClick={() => toast("Clicked")}>Action</button>
          </Row>
        </div>
      </Modal>
    </div>
  );
}
