import { MoonIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Toggle } from "@/components/ui/toggle";
import { setDarkTheme } from "@/lib/theme";

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  // The class outlives route changes, so read it back when a new page mounts the toggle.
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  return (
    <Toggle
      aria-label="Dark mode"
      pressed={dark}
      onPressedChange={(pressed) => {
        setDarkTheme(pressed);
        setDark(pressed);
      }}
    >
      <MoonIcon aria-hidden />
    </Toggle>
  );
}

export { ThemeToggle };
