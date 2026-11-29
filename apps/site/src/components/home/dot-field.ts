import { definePrimitive } from "@ui-sdk/core";

const gap = 14;
const dot = 2;
const reach = 150;
// Milliseconds between frames: a slow wave needs no more than thirty a second.
const frame = 33;

// Three waves crossing, from 0 to 1, sharpened so only the crests stand out.
const wave = (column: number, row: number, time: number) => {
  const sum =
    Math.sin(column * 0.22 + time) +
    Math.sin(row * 0.31 - time * 0.7) +
    Math.sin((column + row) * 0.13 + time * 0.45);
  return ((sum + 3) / 6) ** 3;
};

// Eases from 0 to 1, flat at both ends, so a fade shows no line where it starts or stops.
const ease = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

const animate = (canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: -reach, y: -reach };
  let { color } = getComputedStyle(canvas);
  let visible = true;
  let request = 0;
  let last = 0;

  const draw = (now: number) => {
    const { width, height } = canvas.getBoundingClientRect();
    context.clearRect(0, 0, width, height);
    context.fillStyle = color;
    const time = now / 1400;
    for (let row = 0; row * gap < height; row += 1) {
      const y = row * gap + gap / 2;
      // The field rises from the bottom edge. The pointer's glow fades with it, or it would be
      // cut along the top of the canvas.
      const rise = ease(y / (height * 0.75));
      for (let column = 0; column * gap < width; column += 1) {
        const x = column * gap + gap / 2;
        const near = ease(1 - Math.hypot(x - pointer.x, y - pointer.y) / reach) * rise;
        const size = dot + near * 2;
        context.globalAlpha = Math.min(1, (0.07 + wave(column, row, time) * 0.6) * rise + near);
        context.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }
  };

  const tick = (now: number) => {
    if (now - last >= frame) {
      last = now;
      draw(now);
    }
    request = visible ? requestAnimationFrame(tick) : 0;
  };

  const resize = new ResizeObserver(() => {
    const { width, height } = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(last);
  });
  const theme = new MutationObserver(() => {
    ({ color } = getComputedStyle(canvas));
    draw(last);
  });
  // Off screen, it costs nothing.
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !still && request === 0) {
      request = requestAnimationFrame(tick);
    }
  });
  const follow = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
  };

  resize.observe(canvas);
  theme.observe(document.documentElement, { attributeFilter: ["class"], attributes: true });
  seen.observe(canvas);
  if (!still) {
    window.addEventListener("pointermove", follow, { passive: true });
  }
  return () => {
    cancelAnimationFrame(request);
    resize.disconnect();
    theme.disconnect();
    seen.disconnect();
    window.removeEventListener("pointermove", follow);
  };
};

const start = (element: Element) => {
  const context = element instanceof HTMLCanvasElement ? element.getContext("2d") : null;
  return context === null || !(element instanceof HTMLCanvasElement)
    ? undefined
    : animate(element, context);
};

// A decorative field of dots that waves and lights up under the pointer. It holds still for
// anyone who asked for less motion.
const dotField = definePrimitive({
  name: "dot-field",
  state: () => ({}),
  api: () => ({}),
  agent: { actions: [] },
  slots: (slot) => ({
    root: slot({ attrs: () => ({ "aria-hidden": "true" }) }),
    canvas: slot({ bind: (element) => start(element) }),
  }),
});

export { dotField };
