"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ComponentProps, ReactNode, RefObject } from "react";
import { cn } from "cn";
import { BLUE_NOISE_64_BASE64 } from "./blue-noise";

export type Rgba = readonly [number, number, number, number];

export const DITHER_COLOR_NAMES = [
  "ink",
  "blue",
  "purple",
  "green",
  "pink",
  "orange",
  "red",
  "grey",
] as const;

export type DitherColorName = (typeof DITHER_COLOR_NAMES)[number];

const FALLBACKS = {
  blue: "oklch(0.64 0.16 245)",
  green: "oklch(0.68 0.16 152)",
  grey: "oklch(0.6 0 0)",
  ink: "oklch(0.6 0.2 270)",
  orange: "oklch(0.72 0.16 58)",
  pink: "oklch(0.66 0.19 352)",
  purple: "oklch(0.62 0.2 302)",
  red: "oklch(0.62 0.21 26)",
} as const satisfies Record<DitherColorName, string>;

export const DITHER_COLORS = {
  blue: "--dither-color-blue",
  green: "--dither-color-green",
  grey: "--dither-color-grey",
  ink: "--dither-ink",
  orange: "--dither-color-orange",
  pink: "--dither-color-pink",
  purple: "--dither-color-purple",
  red: "--dither-color-red",
} as const satisfies Record<DitherColorName, `--${string}`>;

// oxlint-disable-next-line typescript/ban-types -- `string & {}` keeps editor autocomplete for the names.
export type DitherColor = DitherColorName | (string & {});

export type DitherPalette = readonly [DitherColor, DitherColor, ...DitherColor[]];

export const DEFAULT_PALETTE = ["--dither-paper", "--dither-ink"] as const satisfies DitherPalette;

const isColorName = (value: string): value is DitherColorName =>
  Object.hasOwn(DITHER_COLORS, value);

export const cssColor = (value: DitherColor): string => {
  if (isColorName(value)) {
    return `var(${DITHER_COLORS[value]}, ${FALLBACKS[value]})`;
  }
  return value.startsWith("--") ? `var(${value})` : value;
};

export const MOTION = {
  base: 240,
  ease: "cubic-bezier(0.23, 1, 0.32, 1)",
  fast: 150,
  slow: 600,
} as const;

const COMMENTS = /\/\*[\s\S]*?\*\/|\/\/[^\r\n]*/g;
const DIRECTIVE = /^[ \t]*#/m;
const STRUCT = /^\s*(?:(?:lowp|mediump|highp|const|uniform)\s+)*struct\b/;
const PRECISION = /^\s*precision\b/;
const TOKEN =
  /\d+\.\d*(?:[eE][-+]?\d+)?|\.\d+(?:[eE][-+]?\d+)?|\d+(?:[eE][-+]?\d+)?|[A-Za-z_]\w*|\+\+|--|<=|>=|==|!=|&&|\|\||\^\^|[-+*/]=|\S/g;

const topLevelChunks = (source: string): string[] => {
  const code = source.replaceAll(COMMENTS, " ");
  const chunks: string[] = [];
  let depth = 0;
  let start = 0;
  const cut = (end: number) => {
    const chunk = code.slice(start, end).trim();
    start = end;
    if (chunk !== "") {
      chunks.push(chunk);
    }
  };
  for (let index = 0; index < code.length; index += 1) {
    const char = code[index];
    if (char === "{") {
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0 && !STRUCT.test(code.slice(start, index))) {
        cut(index + 1);
      }
    } else if (char === ";" && depth === 0) {
      cut(index + 1);
    }
  }
  cut(code.length);
  return chunks;
};

const tokens = (chunk: string) => chunk.match(TOKEN)?.join(" ") ?? "";

const hasDirective = (source: string) => DIRECTIVE.test(source.replaceAll(COMMENTS, " "));

export const withoutSharedHelpers = (field: string, colorField: string): string => {
  if (hasDirective(field) || hasDirective(colorField)) {
    return colorField;
  }
  const defined = new Set(topLevelChunks(field).map(tokens));
  return topLevelChunks(colorField)
    .filter((chunk) => PRECISION.test(chunk) || !defined.has(tokens(chunk)))
    .join("\n");
};

export type DitherMatrix = "bayer2" | "bayer4" | "bayer8" | "blue-noise";

export const DITHER_MATRICES = [
  "bayer2",
  "bayer4",
  "bayer8",
  "blue-noise",
] as const satisfies readonly DitherMatrix[];

export interface ThresholdMap {
  readonly size: number;
  readonly thresholds: Float32Array;
  readonly ranks: Uint8Array;
  readonly steps: number;
}

const fromRanks = (size: number, ranks: Uint8Array, steps: number) => ({
  ranks,
  size,
  steps,
  thresholds: Float32Array.from(ranks, (rank) => (rank + 0.5) / steps),
});

const bayerRanks = (size: number): Uint8Array => {
  const ranks = new Uint8Array(size * size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let rank = 0;
      for (let bit = 1; bit < size; bit *= 2) {
        const xBit = Math.floor(x / bit) % 2;
        const yBit = Math.floor(y / bit) % 2;
        rank = rank * 4 + 2 * ((xBit + yBit) % 2) + yBit;
      }
      ranks[y * size + x] = rank;
    }
  }
  return ranks;
};

const decodeBase64 = (value: string): Uint8Array => {
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.codePointAt(0) ?? 0);
};

export const BAYER_2: ThresholdMap = fromRanks(2, bayerRanks(2), 4);
export const BAYER_4: ThresholdMap = fromRanks(4, bayerRanks(4), 16);
export const BAYER_8: ThresholdMap = fromRanks(8, bayerRanks(8), 64);

export const BLUE_NOISE_64: ThresholdMap = fromRanks(64, decodeBase64(BLUE_NOISE_64_BASE64), 256);

export const getThresholdMap = (matrix: DitherMatrix): ThresholdMap => {
  switch (matrix) {
    case "bayer2": {
      return BAYER_2;
    }
    case "bayer4": {
      return BAYER_4;
    }
    case "bayer8": {
      return BAYER_8;
    }
    case "blue-noise": {
      return BLUE_NOISE_64;
    }
    default: {
      const exhaustive: never = matrix;
      return exhaustive;
    }
  }
};

const wrap = (value: number, size: number) => ((Math.floor(value) % size) + size) % size;

export const thresholdAt = (matrix: DitherMatrix, x: number, y: number) => {
  const map = getThresholdMap(matrix);
  return map.thresholds[wrap(y, map.size) * map.size + wrap(x, map.size)] ?? 0;
};

export const isInked = (matrix: DitherMatrix, x: number, y: number, tone: number) =>
  tone > thresholdAt(matrix, x, y);

const DEFAULT_CELL = 3;

let probe: CanvasRenderingContext2D | null = null;

const getProbe = () => {
  if (!probe) {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    probe = canvas.getContext("2d", { willReadFrequently: true });
  }
  return probe;
};

export const resolveColor = (value: DitherColor, el?: Element | null): Rgba => {
  const host = el ?? document.documentElement;
  const span = document.createElement("span");
  span.style.color = cssColor(value);
  span.style.display = "none";
  host.append(span);
  const { color } = getComputedStyle(span);
  span.remove();

  const context = getProbe();
  if (!context) {
    return [0, 0, 0, 1];
  }
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 0] = context.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255, a / 255];
};

export const readDitherCell = (el?: Element | null): number => {
  const host = el ?? document.documentElement;
  const value = Number.parseFloat(getComputedStyle(host).getPropertyValue("--dither-cell"));
  return Number.isFinite(value) && value > 0 ? value : DEFAULT_CELL;
};

const themeListeners = new Set<() => void>();
let stopWatchingTheme: (() => void) | null = null;

export const subscribeToTheme = (listener: () => void): (() => void) => {
  themeListeners.add(listener);
  if (!stopWatchingTheme) {
    const notifyAll = () => {
      for (const notify of themeListeners) {
        notify();
      }
    };
    const observer = new MutationObserver(notifyAll);
    observer.observe(document.documentElement, {
      attributeFilter: ["class", "style", "data-theme", "data-color-scheme"],
      attributes: true,
    });
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    system.addEventListener("change", notifyAll);
    stopWatchingTheme = () => {
      observer.disconnect();
      system.removeEventListener("change", notifyAll);
    };
  }
  return () => {
    themeListeners.delete(listener);
    if (themeListeners.size === 0) {
      stopWatchingTheme?.();
      stopWatchingTheme = null;
    }
  };
};

const DEFAULT_NAMES = ["--dither-ink", "--dither-paper"] as const;

type ResolvedColors<Names extends readonly DitherColor[]> = {
  readonly [Index in keyof Names]: Rgba;
};

export function useDitherColors(
  el?: RefObject<Element | null>,
): ResolvedColors<typeof DEFAULT_NAMES> | null;
export function useDitherColors<const Names extends readonly DitherColor[]>(
  el: RefObject<Element | null> | undefined,
  names: Names,
): ResolvedColors<Names> | null;
export function useDitherColors(
  el?: RefObject<Element | null>,
  names: readonly DitherColor[] = DEFAULT_NAMES,
): readonly Rgba[] | null {
  const [colors, setColors] = useState<readonly Rgba[] | null>(null);
  const key = names.join("|");

  useEffect(() => {
    const list = key === "" ? [] : key.split("|");
    const read = () => {
      setColors(list.map((name) => resolveColor(name, el?.current)));
    };
    read();
    return subscribeToTheme(read);
  }, [el, key]);

  return colors;
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const subscribeToReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => {
    query.removeEventListener("change", onChange);
  };
};

export const usePrefersReducedMotion = (): boolean =>
  useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );

const subscribeToVisibility = (onChange: () => void) => {
  document.addEventListener("visibilitychange", onChange);
  return () => {
    document.removeEventListener("visibilitychange", onChange);
  };
};

export const useDocumentVisible = (): boolean =>
  useSyncExternalStore(
    subscribeToVisibility,
    () => document.visibilityState === "visible",
    () => true,
  );

export const useInView = (
  ref: RefObject<Element | null>,
  { rootMargin = "120px" }: { rootMargin?: string } = {},
): boolean => {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry?.isIntersecting ?? false);
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [ref, rootMargin]);

  return inView;
};

export type FrameLoopState = "running" | "paused" | "static";

export type FrameLoopCallback = (time: number, delta: number) => void;

export interface FrameLoopOptions {
  target?: RefObject<Element | null>;
  enabled?: boolean;
  fps?: number;
  stillTime?: number;
}

const NO_TARGET: RefObject<Element | null> = { current: null };

const MAX_DELTA = 0.1;

export const useFrameLoop = (
  callback: FrameLoopCallback,
  { target, enabled = true, fps = 30, stillTime = 0 }: FrameLoopOptions = {},
): FrameLoopState => {
  const callbackRef = useRef(callback);
  useEffect(() => {
    callbackRef.current = callback;
  });

  const reducedMotion = usePrefersReducedMotion();
  const visible = useDocumentVisible();
  const inView = useInView(target ?? NO_TARGET);
  const onScreen = target ? inView : true;

  const isStatic = reducedMotion || !enabled;
  const isRunning = !isStatic && visible && onScreen;
  const timeRef = useRef(0);

  useEffect(() => {
    if (isStatic) {
      callbackRef.current(stillTime, 0);
      return;
    }
    if (!isRunning) {
      return;
    }
    const interval = 1000 / Math.max(1, fps);
    let frame = 0;
    let lastTick = performance.now();
    let lastDraw = -Infinity;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const delta = Math.min((now - lastTick) / 1000, MAX_DELTA);
      lastTick = now;
      timeRef.current += delta;
      if (now - lastDraw >= interval - 2) {
        const sinceDraw = Math.min((now - lastDraw) / 1000, MAX_DELTA);
        lastDraw = now;
        callbackRef.current(timeRef.current, sinceDraw);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [isStatic, isRunning, fps, stillTime]);

  if (isStatic) {
    return "static";
  }
  return isRunning ? "running" : "paused";
};

export type ShaderUniformValue =
  | number
  | readonly [number, number]
  | readonly [number, number, number]
  | readonly [number, number, number, number];

export type DitherUniforms = Readonly<Record<string, ShaderUniformValue>>;

export type DitherShaderState = "fallback" | "running" | "paused" | "static";

const GLSL_HELPERS = `
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 dither_permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = dither_permute(dither_permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 rotate = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    sum += amp * snoise(p);
    p = rotate * p * 2.02 + vec2(11.3, 4.7);
    amp *= 0.5;
  }
  return clamp(0.5 + 0.5 * sum / 0.9375, 0.0, 1.0);
}

vec3 spectrum(float h) {
  vec3 rgb = clamp(abs(mod(fract(h) * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return rgb * rgb * (3.0 - 2.0 * rgb);
}

vec4 dither_paletteEntry(float index) {
  return texture2D(u_palette, vec2((index + 0.5) / u_paletteSize, 0.5));
}

vec4 paletteColor(float x) {
  float last = u_paletteSize - 1.0;
  float scaled = clamp(x, 0.0, 1.0) * (last - 1.0);
  float index = floor(scaled);
  vec4 from = dither_paletteEntry(1.0 + index);
  vec4 to = dither_paletteEntry(min(2.0 + index, last));
  return mix(from, to, scaled - index);
}

vec4 dither_rgba(vec3 color) {
  return vec4(color, 1.0);
}

vec4 dither_rgba(vec4 color) {
  return color;
}
`;

const VERTEX_SHADER = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

interface UniformSpec {
  readonly name: string;
  readonly size: 1 | 2 | 3 | 4;
}

const IDENTIFIER = /^[A-Za-z][A-Za-z0-9_]*$/;
const GLSL_TYPES = { 1: "float", 2: "vec2", 3: "vec3", 4: "vec4" } as const;

const uniformSize = (value: ShaderUniformValue): UniformSpec["size"] =>
  typeof value === "number" ? 1 : value.length;

const uniformSpecs = (uniforms: DitherUniforms): UniformSpec[] =>
  Object.keys(uniforms)
    .toSorted()
    .flatMap((name) => {
      const value = uniforms[name];
      if (value === undefined) {
        return [];
      }
      if (!IDENTIFIER.test(name) || name.startsWith("u_")) {
        console.error(
          `[dither-core] uniform "${name}" skipped: names must be GLSL identifiers and not start with "u_"`,
        );
        return [];
      }
      return [{ name, size: uniformSize(value) }];
    });

const PALETTE_COLOR = `
  float scaled = tone * (u_paletteSize - 1.0);
  float index = floor(scaled);
  index = min(index + step(threshold, scaled - index), u_paletteSize - 1.0);
  vec4 color = dither_paletteEntry(index);`;

const FIELD_COLOR = `
  float ink = min(floor(tone) + step(threshold, fract(tone)), 1.0);
  vec4 color = ink > 0.5
    ? dither_rgba(colorField(uv, u_resolution, u_time))
    : dither_paletteEntry(0.0);
  color = clamp(color, 0.0, 1.0);`;

const fragmentShader = (
  field: string,
  colorField: string | undefined,
  specs: readonly UniformSpec[],
) => `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_levels;
uniform sampler2D u_thresholds;
uniform float u_matrixSize;
uniform float u_rankStep;
uniform sampler2D u_palette;
uniform float u_paletteSize;
${specs.map(({ name, size }) => `uniform ${GLSL_TYPES[size]} ${name};`).join("\n")}
${GLSL_HELPERS}
${field}
${colorField === undefined ? "" : withoutSharedHelpers(field, colorField)}

void main() {
  vec2 cell = floor(gl_FragCoord.xy);
  vec2 uv = (cell + 0.5) / u_resolution;
  float tone = clamp(field(uv, u_resolution, u_time), 0.0, 1.0);
  float steps = u_levels - 1.0;
  tone = floor(tone * steps + 0.5) / steps;

  vec2 at = (mod(cell, u_matrixSize) + 0.5) / u_matrixSize;
  float stored = floor(texture2D(u_thresholds, at).r * 255.0 + 0.5);
  float threshold = (stored + 0.5 * u_rankStep) / 256.0;

${colorField === undefined ? PALETTE_COLOR : FIELD_COLOR}
  gl_FragColor = vec4(color.rgb * color.a, color.a);
}
`;

interface DrawInput {
  readonly columns: number;
  readonly rows: number;
  readonly time: number;
  readonly levels: number;
  readonly uniforms: DitherUniforms;
}

interface Renderer {
  readonly setMatrix: (map: ThresholdMap) => void;
  readonly setPalette: (colors: readonly Rgba[]) => void;
  readonly draw: (input: DrawInput) => void;
  readonly dispose: () => void;
}

const compile = (gl: WebGLRenderingContext, type: GLenum, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) {
    return null;
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    if (!gl.isContextLost()) {
      const log = gl.getShaderInfoLog(shader) ?? "";
      console.error("[dither-core] shader failed to compile", log);
      if (log.includes("already has a body")) {
        console.error(
          "[dither-core] a function is defined twice. `field` and `colorField` compile into one shader: give helpers different names, or define a shared helper once, in `field`, and call it from both.",
        );
      }
    }
    gl.deleteShader(shader);
    return null;
  }
  return shader;
};

const createTexture = (gl: WebGLRenderingContext) => {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
};

const createRenderer = (
  gl: WebGLRenderingContext,
  {
    field,
    colorField,
    specs,
  }: {
    field: string;
    colorField: string | undefined;
    specs: readonly UniformSpec[];
  },
): Renderer | null => {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentShader(field, colorField, specs));
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) {
    return null;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const location = (name: string) => gl.getUniformLocation(program, name);
  const uResolution = location("u_resolution");
  const uTime = location("u_time");
  const uLevels = location("u_levels");
  const uMatrixSize = location("u_matrixSize");
  const uRankStep = location("u_rankStep");
  const uPaletteSize = location("u_paletteSize");
  gl.uniform1i(location("u_thresholds"), 0);
  gl.uniform1i(location("u_palette"), 1);
  const custom = specs.map((spec) => ({
    ...spec,
    location: location(spec.name),
  }));

  const thresholds = createTexture(gl);
  const palette = createTexture(gl);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

  return {
    dispose: () => {
      gl.deleteTexture(thresholds);
      gl.deleteTexture(palette);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
    draw: ({ columns, rows, time, levels, uniforms }) => {
      gl.viewport(0, 0, columns, rows);
      gl.uniform2f(uResolution, columns, rows);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uLevels, levels);
      for (const spec of custom) {
        const value = uniforms[spec.name];
        if (value === undefined) {
          continue;
        }
        if (typeof value === "number") {
          gl.uniform1f(spec.location, value);
        } else if (value.length === 2) {
          gl.uniform2f(spec.location, value[0], value[1]);
        } else if (value.length === 3) {
          gl.uniform3f(spec.location, value[0], value[1], value[2]);
        } else {
          gl.uniform4f(spec.location, value[0], value[1], value[2], value[3]);
        }
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    setMatrix: (map) => {
      const rankStep = 256 / map.steps;
      const bytes = Uint8Array.from(map.ranks, (rank) => rank * rankStep);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, thresholds);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.LUMINANCE,
        map.size,
        map.size,
        0,
        gl.LUMINANCE,
        gl.UNSIGNED_BYTE,
        bytes,
      );
      gl.uniform1f(uMatrixSize, map.size);
      gl.uniform1f(uRankStep, rankStep);
    },
    setPalette: (colors) => {
      const bytes = new Uint8Array(colors.length * 4);
      for (const [index, color] of colors.entries()) {
        bytes.set(
          color.map((channel) => Math.round(channel * 255)),
          index * 4,
        );
      }
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, palette);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        colors.length,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        bytes,
      );
      gl.uniform1f(uPaletteSize, colors.length);
    },
  };
};

export const MAX_LIVE_CONTEXTS = 8;

interface ContextSlot {
  near: boolean;
  onScreen: boolean;
  lastSeen: number;
  active: boolean;
  readonly setActive: (active: boolean) => void;
}

const slots = new Set<ContextSlot>();

const activate = (slot: ContextSlot, active: boolean) => {
  slot.active = active;
  slot.setActive(active);
};

const leastRecent = (candidates: Iterable<ContextSlot>) => {
  let oldest: ContextSlot | null = null;
  for (const slot of candidates) {
    if (!oldest || slot.lastSeen < oldest.lastSeen) {
      oldest = slot;
    }
  }
  return oldest;
};

const requestContext = (slot: ContextSlot) => {
  if (slot.active) {
    return;
  }
  const live = [...slots].filter((other) => other.active);
  if (live.length >= MAX_LIVE_CONTEXTS) {
    const offscreen = live.filter((other) => !other.onScreen);
    const victim = slot.onScreen ? leastRecent(offscreen) : null;
    if (!victim) {
      return;
    }
    activate(victim, false);
  }
  activate(slot, true);
};

const releaseContext = (slot: ContextSlot) => {
  if (!slot.active) {
    return;
  }
  activate(slot, false);
  const waiting = [...slots].filter((other) => other.near && !other.active);
  const onScreen = waiting.filter((other) => other.onScreen);
  const next = leastRecent(onScreen.length > 0 ? onScreen : waiting);
  if (next) {
    activate(next, true);
  }
};

const hasOnScreenWaiter = () =>
  [...slots].some((other) => other.onScreen && other.near && !other.active);

const useContextSlot = (ref: RefObject<Element | null>): boolean => {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const slot: ContextSlot = {
      active: false,
      lastSeen: 0,
      near: false,
      onScreen: false,
      setActive,
    };
    slots.add(slot);
    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        slot.near = entry?.isIntersecting ?? false;
        if (slot.near) {
          slot.lastSeen = performance.now();
          requestContext(slot);
        } else {
          releaseContext(slot);
        }
      },
      { rootMargin: "200px" },
    );
    const screenObserver = new IntersectionObserver(([entry]) => {
      slot.onScreen = entry?.isIntersecting ?? false;
      if (slot.onScreen && slot.near) {
        slot.lastSeen = performance.now();
        requestContext(slot);
      } else if (!slot.onScreen && slot.active && hasOnScreenWaiter()) {
        releaseContext(slot);
      }
    });
    nearObserver.observe(el);
    screenObserver.observe(el);
    return () => {
      nearObserver.disconnect();
      screenObserver.disconnect();
      slots.delete(slot);
      releaseContext(slot);
    };
  }, [ref]);

  return active;
};

export interface DitherShaderProps extends Omit<ComponentProps<"div">, "children"> {
  field: string;
  colorField?: string;
  uniforms?: DitherUniforms;
  matrix?: DitherMatrix;
  levels?: number;
  cell?: number;
  palette?: DitherPalette;
  speed?: number;
  animate?: boolean;
  fps?: number;
  stillTime?: number;
  fallback?: ReactNode;
}

const NO_UNIFORMS: DitherUniforms = {};

const clampLevels = (levels: number) => Math.min(256, Math.max(2, Math.round(levels)));

const CANVAS_CLASS =
  "absolute top-0 left-0 block opacity-100 transition-opacity duration-700 ease-out [image-rendering:pixelated] group-data-[state=fallback]/dither:opacity-0 group-data-[state=fallback]/dither:duration-0 motion-reduce:transition-none";

export const DitherShader = ({
  field,
  colorField,
  uniforms = NO_UNIFORMS,
  matrix = "bayer4",
  levels,
  cell,
  palette = DEFAULT_PALETTE,
  speed = 1,
  animate = true,
  fps = 30,
  stillTime = 0,
  fallback,
  className,
  "aria-hidden": ariaHidden = true,
  ref,
  ...props
}: DitherShaderProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const setRoot = (node: HTMLDivElement | null) => {
    rootRef.current = node;
    if (typeof ref === "function") {
      return ref(node);
    }
    if (ref) {
      ref.current = node;
    }
  };
  const rendererRef = useRef<Renderer | null>(null);
  const sizeRef = useRef({ columns: 0, rows: 0 });
  const timeRef = useRef(stillTime);
  const [hasFrame, setHasFrame] = useState(false);
  const hasFrameRef = useRef(false);
  const hasContext = useContextSlot(rootRef);

  const map = getThresholdMap(matrix);
  const resolvedLevels = clampLevels(levels ?? map.steps + 1);
  const paletteKey = palette.join("|");
  const specs = uniformSpecs(uniforms);
  const specKey = specs.map(({ name, size }) => `${name}:${size}`).join(",");

  const markFrame = (drawn: boolean) => {
    if (hasFrameRef.current !== drawn) {
      hasFrameRef.current = drawn;
      setHasFrame(drawn);
    }
  };

  const live = useRef({
    levels: resolvedLevels,
    map,
    paletteKey,
    speed,
    uniforms,
  });
  const drawRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    live.current = { levels: resolvedLevels, map, paletteKey, speed, uniforms };
    drawRef.current = () => {
      const renderer = rendererRef.current;
      const { columns, rows } = sizeRef.current;
      if (!renderer || columns === 0 || rows === 0) {
        return;
      }
      renderer.draw({
        columns,
        levels: live.current.levels,
        rows,
        time: timeRef.current,
        uniforms: live.current.uniforms,
      });
      markFrame(true);
    };
  });

  const reducedMotion = usePrefersReducedMotion();
  const hasRunRef = useRef(false);
  useEffect(() => {
    hasRunRef.current = false;
  }, [stillTime]);

  const loopState = useFrameLoop(
    (time, delta) => {
      if (delta > 0) {
        timeRef.current += delta * live.current.speed;
        hasRunRef.current = true;
      } else if (reducedMotion || !hasRunRef.current) {
        timeRef.current = time;
      }
      drawRef.current?.();
    },
    { enabled: animate, fps, stillTime, target: rootRef },
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !hasContext) {
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.className = CANVAS_CLASS;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
      premultipliedAlpha: true,
      stencil: false,
    });
    if (!gl) {
      return;
    }
    root.append(canvas);

    const resolvePalette = () =>
      live.current.paletteKey.split("|").map((color) => resolveColor(color, root));

    const build = () => {
      rendererRef.current?.dispose();
      const renderer = createRenderer(gl, { colorField, field, specs });
      rendererRef.current = renderer;
      renderer?.setMatrix(live.current.map);
      renderer?.setPalette(resolvePalette());
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const cssCell = cell ?? readDitherCell(root);
      const deviceCell = Math.max(1, Math.round(cssCell * dpr));
      const snapped = deviceCell / dpr;
      const style = getComputedStyle(root);
      const width = Number.parseFloat(style.width) || root.offsetWidth;
      const height = Number.parseFloat(style.height) || root.offsetHeight;
      const columns = Math.max(1, Math.ceil(width / snapped));
      const rows = Math.max(1, Math.ceil(height / snapped));
      sizeRef.current = { columns, rows };
      canvas.width = columns;
      canvas.height = rows;
      canvas.style.width = `${columns * snapped}px`;
      canvas.style.height = `${rows * snapped}px`;
      drawRef.current?.();
    };

    const onThemeChange = () => {
      rendererRef.current?.setPalette(resolvePalette());
      drawRef.current?.();
    };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      rendererRef.current = null;
      markFrame(false);
    };
    const onContextRestored = () => {
      build();
      drawRef.current?.();
    };

    build();
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(root);
    const unsubscribe = subscribeToTheme(onThemeChange);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    return () => {
      resizeObserver.disconnect();
      unsubscribe();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      rendererRef.current?.dispose();
      rendererRef.current = null;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
      markFrame(false);
    };
  }, [field, colorField, specKey, cell, hasContext]);

  useEffect(() => {
    rendererRef.current?.setMatrix(map);
  }, [map]);

  useEffect(() => {
    const root = rootRef.current;
    if (root) {
      rendererRef.current?.setPalette(
        paletteKey.split("|").map((color) => resolveColor(color, root)),
      );
    }
  }, [paletteKey]);

  useEffect(() => {
    if (loopState !== "running") {
      drawRef.current?.();
    }
  });

  const state: DitherShaderState = hasFrame ? loopState : "fallback";

  return (
    <div
      ref={setRoot}
      aria-hidden={ariaHidden}
      data-state={state}
      className={cn("group/dither pointer-events-none relative overflow-hidden", className)}
      {...props}
    >
      <div
        data-dither-fallback
        className="absolute inset-0 opacity-0 transition-opacity delay-700 duration-0 group-data-[state=fallback]/dither:opacity-100 group-data-[state=fallback]/dither:delay-0"
      >
        {fallback ?? (
          <div className="absolute inset-0" style={{ backgroundColor: cssColor(palette[0]) }} />
        )}
      </div>
    </div>
  );
};
