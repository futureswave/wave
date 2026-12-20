// Shared GLSL. The cloud field is evaluated both by the cloud wisps above the
// map and by the terrain (for their shadows), so the two always line up.

export const NOISE_GLSL = /* glsl */ `
  float vHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(vHash(i), vHash(i + vec2(1, 0)), u.x), mix(vHash(i + vec2(0, 1)), vHash(i + vec2(1, 1)), u.x), u.y);
  }
  float vFbm(vec2 p) {
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 4; i++) { s += a * vNoise(p); p = p * 2.03 + 17.1; a *= 0.5; }
    return s;
  }
  // 0 = clear sky, 1 = thick cloud. p in world XZ, t in seconds.
  float cloudDensity(vec2 p, float t) {
    vec2 q = p * 0.16 + vec2(t * 0.012, t * 0.006);
    return smoothstep(0.52, 0.78, vFbm(q));
  }
`;
