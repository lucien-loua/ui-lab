import type { DitherUniforms } from "@/components/primitives/dither/shader";

type Four = readonly [number, number, number, number];

const longest = 12;

const glyphs: Record<string, string> = {
  "-": "000v000",
  "0": "ehjlphe",
  "1": "4c4444e",
  "2": "eh1248v",
  "3": "v2421he",
  "4": "26aiv22",
  "5": "vgu11he",
  "6": "68guhhe",
  "7": "v124888",
  "8": "ehhehhe",
  "9": "ehhf12c",
  a: "ehhvhhh",
  b: "uhhuhhu",
  c: "ehggghe",
  d: "sihhhis",
  e: "vgguggv",
  f: "vgguggg",
  g: "ehgnhhf",
  h: "hhhvhhh",
  i: "e44444e",
  j: "72222ic",
  k: "hikokih",
  l: "ggggggv",
  m: "hrllhhh",
  n: "hhpljhh",
  o: "ehhhhhe",
  p: "uhhuggg",
  q: "ehhhlid",
  r: "uhhukih",
  s: "fgge11u",
  t: "v444444",
  u: "hhhhhhe",
  v: "hhhhha4",
  w: "hhhllla",
  x: "hha4ahh",
  y: "hhha444",
  z: "v1248gv",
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

const canDraw = (word: string) =>
  word !== "" && word.length <= longest && [...word].every((letter) => letter in glyphs);

const wordUniforms = (word: string): DitherUniforms => {
  const letters = [...word];
  return {
    word0: pair(letters, 0),
    word1: pair(letters, 2),
    word2: pair(letters, 4),
    word3: pair(letters, 6),
    word4: pair(letters, 8),
    word5: pair(letters, 10),
    wordLength: letters.length,
  };
};

const wordShader = `
vec2 wordGlyph(float index) {
  if (index < 0.5) return word0.xy;
  if (index < 1.5) return word0.zw;
  if (index < 2.5) return word1.xy;
  if (index < 3.5) return word1.zw;
  if (index < 4.5) return word2.xy;
  if (index < 5.5) return word2.zw;
  if (index < 6.5) return word3.xy;
  if (index < 7.5) return word3.zw;
  if (index < 8.5) return word4.xy;
  if (index < 9.5) return word4.zw;
  if (index < 10.5) return word5.xy;
  return word5.zw;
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
  float pulled = step(0.5, hash21(vec2(band + 31.0, beat + 7.0)));
  float pull = (hash21(vec2(band + 3.0, beat + 19.0)) - 0.5) * 3.0 * size;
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

export { canDraw, wordShader, wordUniforms };
