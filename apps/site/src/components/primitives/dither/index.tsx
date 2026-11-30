import { definePrimitive } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { cn } from "cn";
import { blastLife, blastShader } from "@/components/primitives/dither/blast";
import { DitherShader } from "@/components/primitives/dither/shader";
import { wordShader, wordUniforms } from "@/components/primitives/dither/word";
import type { Word } from "@/components/primitives/dither/word";

interface DitherFieldOptions {
  interactive?: boolean;
  reach?: number;
}

type Blast = readonly [number, number, number];

interface Pointer {
  blasts: readonly [Blast, Blast, Blast, Blast];
  power: number;
  span: number;
  x: number;
  y: number;
}

const idle: Blast = [0.5, 0.5, -1];

const away: Pointer = {
  blasts: [idle, idle, idle, idle],
  power: 0,
  span: 1,
  x: 0.5,
  y: 0.5,
};

const shared = `
float fieldSquare(vec2 a, vec2 b) {
  vec2 d = abs(a - b);
  return max(d.x, d.y);
}

float fieldStep(float x, float steps) {
  return floor(clamp(x, 0.0, 1.0) * steps + 0.5) / steps;
}

float fieldWave(vec2 p, float t) {
  float sum = sin(p.x * 9.0 + t * 0.7)
    + sin(p.y * 13.0 - t * 0.5)
    + sin((p.x + p.y) * 5.5 + t * 0.32);
  return fieldStep(pow((sum + 3.0) / 6.0, 3.0), 6.0);
}

float fieldNear(vec2 p, float aspect) {
  float d = fieldSquare(p, vec2(fieldPointer.x * aspect, fieldPointer.y)) / fieldReach;
  return fieldStep(pow(clamp(1.0 - d, 0.0, 1.0), 1.5), 4.0) * fieldPower;
}
${blastShader}
vec2 fieldBlock(vec2 uv, vec2 res, float aspect) {
  return (floor(floor(uv * res) / 2.0) + 0.5) * 2.0 / res * vec2(aspect, 1.0);
}

vec3 fieldShock(vec2 p, float aspect) {
  return blastWave(p, aspect, fieldBlast0)
    + blastWave(p, aspect, fieldBlast1)
    + blastWave(p, aspect, fieldBlast2)
    + blastWave(p, aspect, fieldBlast3);
}
`;

const field = `${shared}
float field(vec2 uv, vec2 res, float t) {
  float aspect = res.x / res.y;
  vec2 here = fieldBlock(uv, res, aspect);
  vec3 shock = fieldShock(here, aspect);
  vec2 source = floor((uv - shock.xy / vec2(aspect, 1.0)) * res);
  vec2 block = (floor(source / 2.0) + 0.5) * 2.0 / res;
  float wave = fieldWave(vec2(block.x * aspect, block.y), t);
  float rise = 1.0 - smoothstep(0.0, 0.75, block.y);
  float near = fieldNear(here, aspect);
  float tone = (0.05 + wave * 0.45) * rise + near * (0.2 + wave * 0.4);
  return clamp(tone + shock.z * 0.5, 0.0, 1.0);
}
`;

const wordField = `${shared}${wordShader}
float field(vec2 uv, vec2 res, float t) {
  float aspect = res.x / res.y;
  vec2 here = fieldBlock(uv, res, aspect);
  vec3 shock = fieldShock(here, aspect);
  vec2 source = floor((uv - shock.xy / vec2(aspect, 1.0)) * res);
  vec2 block = (floor(source / 2.0) + 0.5) * 2.0 / res;
  float wave = fieldWave(vec2(block.x * aspect, block.y), t);
  float rise = 1.0 - smoothstep(0.0, 0.75, block.y);
  float near = fieldNear(here, aspect);
  float ground = (0.03 + wave * 0.28) * rise + near * 0.22;
  float full = wordPixel(res) < 3.0 ? 1.0 : 0.62 + wave * 0.5;
  ground += shock.z * 0.4;
  ground *= 1.0 - wordEdge(source, res, t);
  float tone = mix(ground, full - near * 0.5 - shock.z * 0.4, wordInk(source, res, t));
  return clamp(tone, 0.0, 1.0);
}
`;

const palette = ["--background", "--foreground"] as const;

const follow = (
  element: Element,
  api: {
    leave: () => void;
    move: (pointer: Pointer) => void;
    reach: () => number;
  },
) => {
  const target = { power: 0, span: 1, x: 0.5, y: 0.5 };
  const current = { power: 0, span: 1, x: 0.5, y: 0.5 };
  const spots = [
    { x: 0.5, y: 0.5 },
    { x: 0.5, y: 0.5 },
    { x: 0.5, y: 0.5 },
    { x: 0.5, y: 0.5 },
  ];
  const starts = [-1, -1, -1, -1];
  let next = 0;
  let request = 0;

  const blastAt = (index: number, now: number): Blast => {
    const age = starts[index] < 0 ? -1 : (now - starts[index]) / 1000;
    if (age > blastLife) {
      starts[index] = -1;
      return idle;
    }
    return [spots[index].x, spots[index].y, age];
  };

  const step = () => {
    const now = performance.now();
    current.x += (target.x - current.x) * 0.16;
    current.y += (target.y - current.y) * 0.16;
    current.span = target.span;
    current.power += (target.power - current.power) * 0.1;
    api.move({
      ...current,
      blasts: [blastAt(0, now), blastAt(1, now), blastAt(2, now), blastAt(3, now)],
    });
    const settled =
      starts.every((start) => start < 0) &&
      Math.abs(target.x - current.x) < 0.001 &&
      Math.abs(target.y - current.y) < 0.001 &&
      Math.abs(target.power - current.power) < 0.01;
    request = settled ? 0 : requestAnimationFrame(step);
  };
  const run = () => {
    if (request === 0) {
      request = requestAnimationFrame(step);
    }
  };
  const move = (event: PointerEvent) => {
    const { height, left, top, width } = element.getBoundingClientRect();
    const x = (event.clientX - left) / width;
    const y = 1 - (event.clientY - top) / height;
    const inside = x >= -0.2 && x <= 1.2 && y >= -0.2 && y <= 1.2;
    if (inside && target.power === 0) {
      current.x = x;
      current.y = y;
    }
    target.x = x;
    target.y = y;
    target.span = api.reach() / height;
    target.power = inside ? 1 : 0;
    run();
  };
  const leave = () => {
    target.power = 0;
    run();
  };
  const press = (event: PointerEvent) => {
    const { height, left, top, width } = element.getBoundingClientRect();
    const x = (event.clientX - left) / width;
    const y = 1 - (event.clientY - top) / height;
    if (x >= -0.2 && x <= 1.2 && y >= -0.2 && y <= 1.2) {
      spots[next] = { x, y };
      starts[next] = performance.now();
      next = (next + 1) % starts.length;
      target.span = api.reach() / height;
      current.span = target.span;
      run();
    }
  };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", press, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  return () => {
    cancelAnimationFrame(request);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerdown", press);
    document.documentElement.removeEventListener("pointerleave", leave);
  };
};

const ditherField = definePrimitive({
  name: "dither-field",
  options: { interactive: "boolean", reach: "number" },
  state: (_options: DitherFieldOptions) => ({ ...away }),
  api: (context) => ({
    interactive: () => context.options().interactive ?? true,
    leave: () => {
      context.store.set(away);
    },
    move: (pointer: Pointer) => {
      context.store.set(pointer);
    },
    reach: () => context.options().reach ?? 180,
  }),
  agent: { actions: [] },
  slots: (slot) => ({
    root: slot({
      attrs: () => ({ "aria-hidden": "true" }),
      state: (pointer) => ({ ...pointer }),
      bind: (element, part) =>
        !part.api.interactive() || matchMedia("(prefers-reduced-motion: reduce)").matches
          ? undefined
          : follow(element, part.api),
    }),
  }),
});

const { Root } = createParts(ditherField, { root: "div" });

const DitherField = ({
  className,
  interactive,
  reach,
  word,
}: {
  className?: string;
  interactive?: boolean;
  reach?: number;
  word?: Word;
}) => (
  <Root
    interactive={interactive}
    reach={reach}
    className={cn(
      "pointer-events-none",
      word === undefined && "mask-[linear-gradient(to_top,black_35%,transparent)]",
      className,
    )}
  >
    {(state) => (
      <DitherShader
        className="absolute inset-0"
        cell={5}
        fps={60}
        field={word === undefined ? field : wordField}
        matrix="bayer4"
        palette={palette}
        stillTime={5}
        uniforms={{
          fieldPointer: [state.x, state.y],
          fieldBlast0: state.blasts[0],
          fieldBlast1: state.blasts[1],
          fieldBlast2: state.blasts[2],
          fieldBlast3: state.blasts[3],
          fieldPower: state.power,
          fieldReach: state.span,
          ...(word !== undefined && wordUniforms(word)),
        }}
      />
    )}
  </Root>
);

export { DitherField };
