const blastLife = 1.2;

const blastShader = `
vec3 blastWave(vec2 p, float aspect, vec3 blast) {
  if (blast.z < 0.0) {
    return vec3(0.0);
  }
  float life = clamp(blast.z / ${blastLife.toFixed(1)}, 0.0, 1.0);
  vec2 from = p - vec2(blast.x * aspect, blast.y);
  vec2 side = abs(from) / max(max(abs(from.x), abs(from.y)), 0.0001);
  float corner = pow(pow(side.x, 8.0) + pow(side.y, 8.0), 0.125);
  float d = max(abs(from.x), abs(from.y)) * corner / fieldReach;
  float travel = 3.2 * (1.0 - pow(1.0 - life, 1.8));
  float width = mix(0.4, 0.9, life);
  float x = (d - travel) / width;
  float fade = smoothstep(0.0, 0.08, life) * pow(1.0 - life, 1.6) / (1.0 + 0.8 * d);
  float height = exp(-x * x) * cos(x * 2.2) * fade;
  vec2 dir = sign(from) * pow(side / corner, vec2(7.0)) * smoothstep(0.0, 0.35, d);
  return vec3(dir * height * width * 0.45 * fieldReach, height);
}
`;

export { blastLife, blastShader };
