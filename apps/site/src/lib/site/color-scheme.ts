import { createColorScheme, createLocalStorage } from "@ui-sdk/core";

const skipTransitions = () => {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      root.classList.remove("theme-switching");
    });
  });
};

const colorScheme = createColorScheme({
  global: true,
  storage: createLocalStorage("theme"),
  onValueChange: (_value, { reason }) => {
    if (reason !== "restore") {
      skipTransitions();
    }
  },
  onSystemValueChange: skipTransitions,
});

export { colorScheme };
