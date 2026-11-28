import { Hint } from "@/components/layout/hint";
import { MoonIcon } from "@phosphor-icons/react";
import { useShortcut } from "@ui-sdk/react/shortcuts";
import { useEffect, useState } from "react";
import { Toggle } from "@/components/ui/toggle";
import { setDarkTheme } from "@/lib/theme";

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  // The class outlives route changes, so read it back when a new page mounts the toggle.
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const change = (next: boolean) => {
    setDarkTheme(next);
    setDark(next);
  };
  useShortcut("mod+alt+t", () => change(!dark), { description: "Toggle dark mode" });
  return (
    <Hint label="Dark mode" shortcut="mod+alt+t">
      <Toggle
        aria-label="Dark mode"
        pressed={dark}
        onPressedChange={change}
        variant="ghost"
        size="icon"
      >
        <MoonIcon aria-hidden weight={dark ? "fill" : "regular"} />
      </Toggle>
    </Hint>
  );
}

export { ThemeToggle };
