import { MotionConfig } from "motion/react";
import { useState } from "react";
import { MenuHost } from "./components/MenuHost";
import { ToastHost } from "./components/ToastHost";
import { TooltipHost } from "./components/TooltipHost";
import { useSettings } from "./lib/settings";
import { Shell, type ViewId } from "./views/Shell";
import { SettingsSheet } from "./views/SettingsSheet";

export function App() {
  const [view, setView] = useState<ViewId>("overview");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const motion = useSettings((s) => s.settings.motion);
  const reduced = motion === "reduced" ? "always" : motion === "full" ? "never" : "user";

  return (
    <MotionConfig reducedMotion={reduced}>
      <Shell view={view} onView={setView} onOpenSettings={() => setSettingsOpen(true)} />
      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <TooltipHost />
      <MenuHost />
      <ToastHost />
    </MotionConfig>
  );
}
