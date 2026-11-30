import type { DitherUniforms } from "@/components/primitives/dither/shader";

type Word = "404" | "error";

type Four = readonly [number, number, number, number];

const glyphs: Record<string, string> = {
  "0": "ehjlphe",
  "4": "26aiv22",
  e: "vgguggv",
  o: "ehhhhhe",
  r: "uhhukih",
};

const rows = (bits: string) =>
  [...bits].reduce((total, row) => total * 32 + Number.parseInt(row, 32), 0);

const pack = (letter: string | undefined): readonly [number, number] => {
  const bits = glyphs[letter ?? ""] ?? "0000000";
  return [rows(bits.slice(0, 4)), rows(bits.slice(4))];
};

const pair = (letters: string[], at: number): Four => [
  ...pack(letters[at]),
  ...pack(letters[at + 1]),
];

const wordUniforms = (word: Word): DitherUniforms => {
  const letters = [...word];
  return {
    word0: pair(letters, 0),
    word1: pair(letters, 2),
    word2: pair(letters, 4),
    wordLength: letters.length,
    wordTorn: word === "error" ? 1 : 0,
  };
};

const wordShader = `
vec2 wordGlyph(float index) {
  if (index < 0.5) return word0.xy;
  if (index < 1.5) return word0.zw;
  if (index < 2.5) return word1.xy;
  if (index < 3.5) return word1.zw;
  return word2.xy;
}

float wordPixel(vec2 res) {
  float columns = wordLength * 6.0 - 1.0;
  return max(1.0, floor(min(res.x * 0.92 / columns, res.y * 0.6 / 7.0)));
}

float wordInk(vec2 cell, vec2 res, float t) {
  float size = wordPixel(res);
  vec2 box = vec2(wordLength * 6.0 - 1.0, 7.0);
  vec2 origin = floor((res - box * size) * 0.5);
  float band = floor((cell.y - origin.y) / size);
  float beat = floor(t * 0.8);
  float pulled = step(0.65, hash21(vec2(band + 31.0, beat + 7.0)));
  float pull = (hash21(vec2(band + 3.0, beat + 19.0)) - 0.5) * 1.6 * size;
  cell.x += floor(pull * pulled * wordTorn);
  vec2 at = floor((cell - origin) / size);
  if (at.x < 0.0 || at.y < 0.0 || at.x >= box.x || at.y >= box.y) {
    return 0.0;
  }
  float column = mod(at.x, 6.0);
  if (column > 4.5) {
    return 0.0;
  }
  float row = 6.0 - at.y;
  vec2 glyph = wordGlyph(floor(at.x / 6.0));
  float rows = row < 3.5 ? glyph.x : glyph.y;
  float shift = (row < 3.5 ? 3.0 - row : 6.0 - row) * 5.0 + 4.0 - column;
  return mod(floor(rows / floor(exp2(shift) + 0.5)), 2.0);
}

float wordEdge(vec2 cell, vec2 res, float t) {
  float ink = 0.0;
  for (int x = -1; x <= 1; x++) {
    for (int y = -1; y <= 1; y++) {
      ink = max(ink, wordInk(cell + vec2(float(x), float(y)) * 2.0, res, t));
    }
  }
  return ink;
}
`;

export { wordShader, wordUniforms };
export type { Word };
