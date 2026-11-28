const key = "theme";

// Runs in <head> before the first paint, so a saved dark theme doesn't flash light.
const themeScript = `try{if(localStorage.getItem("${key}")==="dark")document.documentElement.classList.add("dark")}catch{}`;

function setDarkTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem(key, dark ? "dark" : "light");
  } catch {
    // Storage can be blocked; the theme then lasts until the next reload.
  }
}

export { setDarkTheme, themeScript };
