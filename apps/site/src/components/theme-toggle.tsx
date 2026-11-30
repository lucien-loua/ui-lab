import { MoonIcon, SunIcon } from "@phosphor-icons/react";
import { usePreference } from "@ui-sdk/react/preferences";
import { useShortcut } from "@ui-sdk/react/shortcuts";
import { Hint } from "@/components/hint";
import { Button } from "@/components/ui/button";
import { colorScheme } from "@/lib/site/color-scheme";
import { outsideTypeahead } from "@/lib/site/outside-typeahead";

const ThemeToggle = () => {
  const { resolved } = usePreference(colorScheme);
  const next = resolved === "dark" ? "light" : "dark";
  const toggleTheme = () => {
    colorScheme.set(next);
  };
  useShortcut("d", toggleTheme, { description: "Toggle theme", when: outsideTypeahead });
  const label = `Switch to ${next} theme`;
  return (
    <Hint label={label} shortcut="d">
      <Button variant="outline" size="icon" aria-label={label} onClick={toggleTheme}>
        <MoonIcon aria-hidden className="hidden dark:block" />
        <SunIcon aria-hidden className="dark:hidden" />
      </Button>
    </Hint>
  );
};

export { ThemeToggle };
