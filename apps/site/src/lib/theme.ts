const key = "theme";

// Runs in <head> before the first paint, so a saved dark theme doesn't flash light.
const themeScript = `try{if(localStorage.getItem("${key}")==="dark")document.documentElement.classList.add("dark")}catch{}`;

function setDarkTheme(dark: boolean) {
  const root = document.documentElement;
  // Elements transition at different speeds, which mixes both themes while they switch.
  root.classList.add("theme-switching");
  root.classList.toggle("dark", dark);
  // Two frames, so the new colors are painted before transitions come back.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => root.classList.remove("theme-switching")),
  );
  try {
    localStorage.setItem(key, dark ? "dark" : "light");
  } catch {
    // Storage can be blocked; the theme then lasts until the next reload.
  }
}

export { setDarkTheme, themeScript };
