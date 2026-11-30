import { useSyncExternalStore } from "react";

type Theme = "light" | "dark" | "system";
type ResolvedTheme = "light" | "dark";

const storageKey = "theme";
const darkQuery = "(prefers-color-scheme: dark)";

const themeScript = `try{var t=localStorage.getItem("${storageKey}");if(t==="dark"||(t!=="light"&&matchMedia("${darkQuery}").matches))document.documentElement.classList.add("dark")}catch{}`;

const listeners = new Set<() => void>();
let memory: Theme | null = null;

const isTheme = (value: unknown): value is Theme =>
  value === "light" || value === "dark" || value === "system";

const readStored = (): Theme => {
  if (memory !== null) {
    return memory;
  }
  try {
    const value = localStorage.getItem(storageKey);
    return isTheme(value) ? value : "system";
  } catch {
    return "system";
  }
};

const resolve = (theme: Theme): ResolvedTheme => {
  if (theme === "system") {
    return matchMedia(darkQuery).matches ? "dark" : "light";
  }
  return theme;
};

const apply = (theme: Theme) => {
  const root = document.documentElement;
  const dark = resolve(theme) === "dark";
  if (root.classList.contains("dark") === dark) {
    return;
  }
  root.classList.add("theme-switching");
  root.classList.toggle("dark", dark);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      root.classList.remove("theme-switching");
    });
  });
};

const notify = () => {
  for (const listener of listeners) {
    listener();
  }
};

const store = (theme: Theme) => {
  try {
    localStorage.setItem(storageKey, theme);
    return true;
  } catch {
    return false;
  }
};

const setTheme = (theme: Theme) => {
  memory = store(theme) ? null : theme;
  apply(theme);
  notify();
};

const subscribeTheme = (onChange: () => void) => {
  const media = matchMedia(darkQuery);
  const onSystemChange = () => {
    if (readStored() === "system") {
      apply("system");
    }
    onChange();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey) {
      apply(readStored());
      onChange();
    }
  };
  listeners.add(onChange);
  media.addEventListener("change", onSystemChange);
  addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    media.removeEventListener("change", onSystemChange);
    removeEventListener("storage", onStorage);
  };
};

const subscribeClass = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"], attributes: true });
  return () => {
    observer.disconnect();
  };
};

const getResolvedTheme = (): ResolvedTheme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

const useTheme = () => ({
  theme: useSyncExternalStore(subscribeTheme, readStored, (): Theme => "system"),
  resolvedTheme: useSyncExternalStore(
    subscribeClass,
    getResolvedTheme,
    (): ResolvedTheme => "light",
  ),
  setTheme,
});

export { setTheme, themeScript, useTheme, type ResolvedTheme, type Theme };
