const focusTitle = () => {
  const title = document.querySelector<HTMLElement>("h1");
  title?.setAttribute("tabindex", "-1");
  title?.focus({ preventScroll: true });
};

export { focusTitle };
