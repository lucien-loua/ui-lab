import { MoonIcon, SunIcon } from "@phosphor-icons/react";
import { useShortcut } from "@ui-sdk/react/shortcuts";
import { Hint } from "@/components/layout/hint";
import { Button } from "@/components/ui/button";
import { outsideTypeahead } from "@/lib/outside-typeahead";
import { useTheme } from "@/lib/theme";

// Until someone chooses, the theme follows the system.
const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };
  useShortcut("d", toggleTheme, { description: "Toggle theme", when: outsideTypeahead });
  const Icon = resolvedTheme === "dark" ? MoonIcon : SunIcon;
  const label = resolvedTheme === "dark" ? "Switch to light theme" : "Switch to dark theme";
  return (
    <Hint label={label} shortcut="d">
      <Button variant="outline" size="icon" aria-label={label} onClick={toggleTheme}>
        <Icon aria-hidden />
      </Button>
    </Hint>
  );
};

export { ThemeToggle };
