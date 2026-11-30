import { createHighlighter } from "@tanstack/highlight/core";
import { json } from "@tanstack/highlight/languages/json";
import { shell } from "@tanstack/highlight/languages/shell";
import { toml } from "@tanstack/highlight/languages/toml";
import { tsx } from "@tanstack/highlight/languages/tsx";
import { createThemeCss, createThemeRule } from "@tanstack/highlight/theme";
import { githubDarkTheme } from "@tanstack/highlight/themes/github-dark";
import { githubLightTheme } from "@tanstack/highlight/themes/github-light";

const highlighter = createHighlighter({ languages: [json, shell, toml, tsx] });

const highlightCss = `${createThemeCss({
  light: githubLightTheme,
  dark: githubDarkTheme,
  darkSelector: '.dark, [data-color-scheme="dark"]',
})}

@media (prefers-color-scheme: dark) {
${createThemeRule('[data-color-scheme="system"]', githubDarkTheme)}
}`;

export { highlighter, highlightCss };
