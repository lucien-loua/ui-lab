const observeBounds = (element: HTMLElement) => {
  const measure = () => {
    const rect = element.getBoundingClientRect();
    element.style.setProperty("--bench-top", `${rect.top}px`);
    element.style.setProperty("--bench-left", `${rect.left}px`);
    element.style.setProperty("--bench-right", `${window.innerWidth - rect.right}px`);
    element.style.setProperty("--bench-bottom", `${window.innerHeight - rect.bottom}px`);
    element.style.setProperty("--bench-height", `${rect.height}px`);
  };
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(element);
  window.addEventListener("resize", measure);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", measure);
  };
};

export { observeBounds };
