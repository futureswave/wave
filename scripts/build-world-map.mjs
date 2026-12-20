// Builds every asset the /world 3D map needs from the single source painting.
//
//   npm run build:map        (= node scripts/build-world-map.mjs)
//
// Input:  public/map/world-of-vanth.png   (1024x1024, labels + icons baked in)
// Output: public/map/world-of-vanth.clean.webp  colour texture, labels painted out
//         public/map/heightmap.png              displacement map (sea = black)
//         public/map/normalmap.webp             lighting detail for the relief
//         public/map/region-mask.png            region id per pixel (id * 50)
//         public/map/icons/<id>.webp            the four blue region sigils
//         public/map/characters/<name>-depth.webp  relief for the character holograms
//         public/images/regions/<id>.webp       region key art for the panel
//
// Everything worth tuning lives in CONFIG below. Coordinates are UV: top-left
// of the painting is (0,0), bottom-right is (1,1). Safe to re-run any time.

import { mkdir, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const MAP_DIR = path.join(ROOT, "public", "map");

const CONFIG = {
  source: "world-of-vanth.png",

  /** Areas holding baked-in text/icons. Only label-like pixels inside are removed. */
  labelRects: [
    { x0: 0.03, y0: 0.14, x1: 0.19, y1: 0.285 }, // Nivara icon + name
    { x0: 0.83, y0: 0.24, x1: 0.965, y1: 0.385 }, // Veyra
    { x0: 0.02, y0: 0.505, x1: 0.215, y1: 0.655 }, // The Void
    { x0: 0.52, y0: 0.58, x1: 0.69, y1: 0.715 }, // Novaris
    { x0: 0.61, y0: 0.935, x1: 0.995, y1: 0.995 }, // "THE WORLD OF VANTH"
  ],

  /** Where each sigil sits in the painting (search box around it). */
  icons: [
    { id: "nivara", x0: 0.07, y0: 0.14, x1: 0.16, y1: 0.24 },
    { id: "veyra", x0: 0.85, y0: 0.24, x1: 0.95, y1: 0.34 },
    { id: "the-void", x0: 0.07, y0: 0.51, x1: 0.16, y1: 0.61 },
    { id: "novaris", x0: 0.56, y0: 0.59, x1: 0.66, y1: 0.69 },
  ],
  iconSize: 128,
  /** Clean region logos. When one exists it replaces the sigil cropped from the map. */
  logos: {
    nivara: "public/images/NIVARA LOGO.png",
    veyra: "public/images/VEYRA LOGO.png",
    "the-void": "public/images/The Void LOGO.png",
    novaris: "public/images/NOVARIS LOGO.png",
  },
  logoSize: 256,

  /**
   * Region seeds. The landmass under each seed becomes that region; the big
   * southern island is split between The Void (grey) and Novaris (brown) by
   * colour. `id` here is the mask value / 50 read by the terrain shader and
   * must match `maskIndex` in lib/content/regions.ts.
   */
  regions: [
    { id: 1, key: "nivara", seed: [0.37, 0.18] },
    { id: 2, key: "veyra", seed: [0.72, 0.38] },
    { id: 3, key: "the-void", seed: [0.3, 0.62] },
    { id: 4, key: "novaris", seed: [0.7, 0.7] },
  ],
  /** (r - b) / max over the blurred image above which the south island is Novaris. */
  desertThreshold: 0.24,

  /** Void craters: centre (UV), radius (UV), depth (0..1 height units). */
  craters: [
    { x: 0.259, y: 0.526, r: 0.028, depth: 0.1 },
    { x: 0.256, y: 0.776, r: 0.046, depth: 0.13 },
    { x: 0.334, y: 0.686, r: 0.022, depth: 0.05 },
    { x: 0.397, y: 0.82, r: 0.012, depth: 0.05 },
    { x: 0.206, y: 0.492, r: 0.008, depth: 0.035 },
    { x: 0.332, y: 0.575, r: 0.005, depth: 0.025 },
  ],

  /** Per-region terrain recipe (height units, 1 = brightest pixel). */
  terrain: {
    nivara: { base: 0.45, shoreWidth: 80, detail: 0.85, brightBoost: 0.24 },
    veyra: { base: 0.12, shoreWidth: 35, detail: 0.35, ridge: 0.52 },
    "the-void": { base: 0.18, shoreWidth: 45, detail: 0.4 },
    novaris: { base: 0.24, shoreWidth: 55, detail: 1.5 },
  },
  /** Land never sits lower than this right at the coast, so it clears the water. */
  coastLift: 0.035,
  /** Final smoothing at the coast. Higher = softer, less spiky shores. */
  blurSigma: 3,
  /** Smoothing inland, where ridges should stay crisp. */
  inlandBlurSigma: 1.3,
  /** How far inland (px) the crisp smoothing takes over from the coastal one. */
  inlandBlend: 40,
  /** Weight of the finest relief band (single ridges, crater rims). 0 = off. */
  fineDetail: 0.35,
  /** Height (0..1) to world-slope factor baked into normalmap.webp: 0.9 * 1024 / 10. */
  normalStrength: 92,
  /** Max brightness (0-255) of texture detail copied into painted-out areas. */
  fillDetail: 22,
  textureQuality: 86,

  /** Trait-less character busts (transparent PNG/WebP) that get a depth map. */
  characterDir: "public/images/character",
  /** Rounded "pillow" depth: px from the silhouette edge to full depth. */
  characterDepthRadius: 90,
  characterDepthSize: 320,

  /** Region key art: source file (in sourceDir) -> region id. */
  regionArt: {
    sourceDir: "public/images/mapbackground",
    width: 1600,
    quality: 78,
    files: { nivara: "Nivara.jpeg", veyra: "Veyra.jpeg", "the-void": "The Voit.jpeg", novaris: "Novaris.jpeg" },
  },
};

// ---------------------------------------------------------------------------

const { data: src, info } = await sharp(path.join(MAP_DIR, CONFIG.source))
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;
const N = W * H;
const at = (u, v) => Math.min(H - 1, Math.round(v * (H - 1))) * W + Math.min(W - 1, Math.round(u * (W - 1)));
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/** Separable Gaussian approximation: three box passes. */
function blur(field, sigma) {
  if (sigma <= 0) return Float32Array.from(field);
  const r = Math.max(1, Math.round(Math.sqrt((12 * sigma * sigma) / 3 + 1) / 2));
  let a = Float32Array.from(field);
  let b = new Float32Array(N);
  for (let pass = 0; pass < 3; pass++) {
    for (const horizontal of [true, false]) {
      for (let line = 0; line < (horizontal ? H : W); line++) {
        let acc = 0;
        const len = horizontal ? W : H;
        const idx = (k) => {
          const kk = Math.max(0, Math.min(len - 1, k));
          return horizontal ? line * W + kk : kk * W + line;
        };
        for (let k = -r; k <= r; k++) acc += a[idx(k)];
        for (let k = 0; k < len; k++) {
          b[idx(k)] = acc / (2 * r + 1);
          acc += a[idx(k + r + 1)] - a[idx(k - r)];
        }
      }
      [a, b] = [b, a];
    }
  }
  return a;
}

function dilate(mask, radius) {
  const out = new Uint8Array(N);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!mask[y * W + x]) continue;
      for (let dy = -radius; dy <= radius; dy++)
        for (let dx = -radius; dx <= radius; dx++) {
          if (dx * dx + dy * dy > radius * radius) continue;
          const xx = x + dx, yy = y + dy;
          if (xx >= 0 && yy >= 0 && xx < W && yy < H) out[yy * W + xx] = 1;
        }
    }
  return out;
}

/** Connected components (4-neighbour). Returns label array and sizes. */
function components(mask) {
  const label = new Int32Array(N).fill(-1);
  const sizes = [];
  const stack = new Int32Array(N);
  for (let i = 0; i < N; i++) {
    if (!mask[i] || label[i] >= 0) continue;
    const id = sizes.length;
    let sp = 0, count = 0;
    stack[sp++] = i;
    label[i] = id;
    while (sp) {
      const p = stack[--sp];
      count++;
      const x = p % W, y = (p / W) | 0;
      for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) {
        if (q >= 0 && mask[q] && label[q] < 0) {
          label[q] = id;
          stack[sp++] = q;
        }
      }
    }
    sizes.push(count);
  }
  return { label, sizes };
}

/** Chamfer distance (in px) from every pixel to the nearest pixel where mask is 0. */
function distanceInside(mask) {
  const d = new Float32Array(N);
  for (let i = 0; i < N; i++) d[i] = mask[i] ? 1e6 : 0;
  const A = 1, B = Math.SQRT2;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!d[i]) continue;
      if (x > 0) d[i] = Math.min(d[i], d[i - 1] + A);
      if (y > 0) {
        d[i] = Math.min(d[i], d[i - W] + A);
        if (x > 0) d[i] = Math.min(d[i], d[i - W - 1] + B);
        if (x < W - 1) d[i] = Math.min(d[i], d[i - W + 1] + B);
      }
    }
  for (let y = H - 1; y >= 0; y--)
    for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x;
      if (!d[i]) continue;
      if (x < W - 1) d[i] = Math.min(d[i], d[i + 1] + A);
      if (y < H - 1) {
        d[i] = Math.min(d[i], d[i + W] + A);
        if (x < W - 1) d[i] = Math.min(d[i], d[i + W + 1] + B);
        if (x > 0) d[i] = Math.min(d[i], d[i + W - 1] + B);
      }
    }
  return d;
}

const isWhite = (r, g, b) => Math.min(r, g, b) > 205 && Math.max(r, g, b) - Math.min(r, g, b) < 45;
const isSigilBlue = (r, g, b) => b > 160 && b - r > 60 && b - g > 35;

// --- 1. Sigils: crop before anything is painted over ------------------------
await mkdir(path.join(MAP_DIR, "icons"), { recursive: true });
const iconMask = new Uint8Array(N);
for (const icon of CONFIG.icons) {
  let sx = 0, sy = 0, n = 0;
  const pts = [];
  for (let y = Math.round(icon.y0 * H); y < icon.y1 * H; y++)
    for (let x = Math.round(icon.x0 * W); x < icon.x1 * W; x++) {
      const i = (y * W + x) * 3;
      if (isSigilBlue(src[i], src[i + 1], src[i + 2])) {
        sx += x; sy += y; n++;
        pts.push([x, y]);
      }
    }
  const cx = sx / n, cy = sy / n;
  const dists = pts.map(([x, y]) => Math.hypot(x - cx, y - cy)).sort((a, b) => a - b);
  const r = dists[Math.floor(dists.length * 0.98)] + 1.5;
  for (let y = Math.floor(cy - r - 3); y <= cy + r + 3; y++)
    for (let x = Math.floor(cx - r - 3); x <= cx + r + 3; x++)
      if (Math.hypot(x - cx, y - cy) <= r + 3) iconMask[y * W + x] = 1;

  const logo = CONFIG.logos[icon.id] && path.join(ROOT, CONFIG.logos[icon.id]);
  if (logo && existsSync(logo)) {
    // The logos sit at different sizes in their canvases: trim to the disc,
    // then give each the same small margin.
    const trimmed = await sharp(logo).trim({ threshold: 1 }).png().toBuffer();
    const inner = Math.round(CONFIG.logoSize * 0.98);
    await sharp(trimmed)
      .resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 }, kernel: "lanczos3" })
      .extend({
        top: (CONFIG.logoSize - inner) >> 1,
        bottom: (CONFIG.logoSize - inner + 1) >> 1,
        left: (CONFIG.logoSize - inner) >> 1,
        right: (CONFIG.logoSize - inner + 1) >> 1,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .webp({ quality: 92, alphaQuality: 100 })
      .toFile(path.join(MAP_DIR, "icons", `${icon.id}.webp`));
    console.log(`sigil ${icon.id.padEnd(9)} from logo`);
    continue;
  }

  const side = Math.ceil(r * 2 + 2);
  const left = Math.round(cx - side / 2), top = Math.round(cy - side / 2);
  const circle = Buffer.from(
    `<svg width="${side}" height="${side}"><circle cx="${cx - left}" cy="${cy - top}" r="${r}" fill="#fff"/></svg>`,
  );
  await sharp(src, { raw: { width: W, height: H, channels: 3 } })
    .extract({ left, top, width: side, height: side })
    .ensureAlpha()
    .composite([{ input: circle, blend: "dest-in" }])
    .resize(CONFIG.iconSize, CONFIG.iconSize, { kernel: "lanczos3" })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(path.join(MAP_DIR, "icons", `${icon.id}.webp`));
  console.log(`sigil ${icon.id.padEnd(9)} centre (${(cx / W).toFixed(3)}, ${(cy / H).toFixed(3)}) r ${r.toFixed(1)}px`);
}

// --- 2. Paint out labels ----------------------------------------------------
let hole = new Uint8Array(N);
for (const rect of CONFIG.labelRects)
  for (let y = Math.round(rect.y0 * H); y < rect.y1 * H; y++)
    for (let x = Math.round(rect.x0 * W); x < rect.x1 * W; x++) {
      const p = y * W + x, i = p * 3;
      if (isWhite(src[i], src[i + 1], src[i + 2]) || isSigilBlue(src[i], src[i + 1], src[i + 2])) hole[p] = 1;
    }
hole = dilate(hole, 3);
for (let i = 0; i < N; i++) hole[i] |= iconMask[i];

const isSeaColour = (r, g, b) => {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  return b >= r && b >= g && mx > 0 && (mx - mn) / mx > 0.3 && b < 180;
};
/**
 * Onion-peel fill: each pass fills the rim of the hole from known pixels
 * nearby. With `cls`, a pixel only borrows from pixels of its own class, so
 * sea is filled from sea and land from land.
 */
function onionFill(channels, holeMask, cls) {
  const known = Uint8Array.from(holeMask, (h) => (h ? 0 : 1));
  let remaining = holeMask.reduce((a, b) => a + b, 0);
  while (remaining > 0) {
    const rim = [];
    for (let p = 0; p < N; p++) {
      if (known[p]) continue;
      const x = p % W, y = (p / W) | 0;
      if ((x > 0 && known[p - 1]) || (x < W - 1 && known[p + 1]) || (y > 0 && known[p - W]) || (y < H - 1 && known[p + W])) rim.push(p);
    }
    if (!rim.length) break;
    const filled = [];
    for (const p of rim) {
      const x = p % W, y = (p / W) | 0;
      const acc = new Float32Array(channels.length);
      let wsum = 0;
      for (let dy = -4; dy <= 4; dy++)
        for (let dx = -4; dx <= 4; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const q = yy * W + xx;
          if (!known[q] || (cls && cls[q] !== cls[p])) continue;
          const w = 1 / (1 + dx * dx + dy * dy);
          for (let c = 0; c < channels.length; c++) acc[c] += channels[c][q] * w;
          wsum += w;
        }
      if (wsum > 0) {
        for (let c = 0; c < channels.length; c++) channels[c][p] = acc[c] / wsum;
        filled.push(p);
      }
    }
    // Pixels with no same-class neighbour yet wait for a later pass.
    if (!filled.length) break;
    for (const p of filled) known[p] = 1;
    remaining -= filled.length;
  }
}

const img = new Float32Array(N * 3);
for (let i = 0; i < N * 3; i++) img[i] = src[i];
{
  // 1) Guess where the coastline runs under each label by diffusing the
  //    land/sea indicator inward from the hole's edge.
  const landInd = Float32Array.from({ length: N }, (_, p) =>
    isSeaColour(src[p * 3], src[p * 3 + 1], src[p * 3 + 2]) ? 0 : 1,
  );
  onionFill([landInd], hole);
  const smoothLand = blur(landInd, 2);
  const cls = Uint8Array.from(smoothLand, (v) => (v > 0.5 ? 1 : 0));
  // 2) Low-frequency colour from same-class neighbours.
  const ch = [0, 1, 2].map((c) => Float32Array.from({ length: N }, (_, p) => src[p * 3 + c]));
  onionFill(ch, hole, cls);
  // 3) Texture: borrow high-frequency detail from a nearby, intact pixel of
  //    the same class, so the patch is not a flat smear.
  const lowSrc = ch.map((c) => blur(c, 3));
  const orig = [0, 1, 2].map((c) => Float32Array.from({ length: N }, (_, p) => src[p * 3 + c]));
  // Only borrow from pixels well away from the coast, so no shoreline
  // shadows end up floating in the sea.
  const farFromCoast = blur(landInd, 5);
  const offsets = [];
  for (const d of [70, 100, 130, 160])
    for (let a = 0; a < 8; a++) offsets.push([Math.round(Math.cos((a * Math.PI) / 4) * d), Math.round(Math.sin((a * Math.PI) / 4) * d)]);
  for (let p = 0; p < N; p++) {
    if (!hole[p]) continue;
    const x = p % W, y = (p / W) | 0;
    for (const [dx, dy] of offsets) {
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
      const q = yy * W + xx;
      if (hole[q] || cls[q] !== cls[p]) continue;
      if (cls[p] ? farFromCoast[q] < 0.98 : farFromCoast[q] > 0.02) continue;
      for (let c = 0; c < 3; c++) ch[c][p] += Math.max(-CONFIG.fillDetail, Math.min(CONFIG.fillDetail, orig[c][q] - lowSrc[c][q]));
      break;
    }
  }
  for (let p = 0; p < N; p++) for (let c = 0; c < 3; c++) img[p * 3 + c] = ch[c][p];
}
const clean = Buffer.alloc(N * 3);
for (let i = 0; i < N * 3; i++) clean[i] = Math.max(0, Math.min(255, Math.round(img[i])));
await sharp(clean, { raw: { width: W, height: H, channels: 3 } })
  .webp({ quality: CONFIG.textureQuality, effort: 6 })
  .toFile(path.join(MAP_DIR, "world-of-vanth.clean.webp"));

// --- 3. Land / sea / regions --------------------------------------------------
const R = new Float32Array(N), G = new Float32Array(N), Bc = new Float32Array(N), Y = new Float32Array(N), SAT = new Float32Array(N);
for (let p = 0; p < N; p++) {
  const r = clean[p * 3] / 255, g = clean[p * 3 + 1] / 255, b = clean[p * 3 + 2] / 255;
  R[p] = r; G[p] = g; Bc[p] = b;
  Y[p] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  SAT[p] = mx > 0 ? (mx - mn) / mx : 0;
}
let landRaw = new Float32Array(N);
for (let p = 0; p < N; p++) {
  const sea = Bc[p] >= R[p] && Bc[p] >= G[p] && SAT[p] > 0.3 && Bc[p] < 0.7;
  landRaw[p] = sea ? 0 : 1;
}
landRaw = blur(landRaw, 1.5);
const landMask = Uint8Array.from(landRaw, (v) => (v > 0.5 ? 1 : 0));
// Keep only the islands that hold a region seed; drop foam specks.
const { label } = components(landMask);
const keep = new Set(CONFIG.regions.map((r) => label[at(...r.seed)]).filter((l) => l >= 0));
for (let p = 0; p < N; p++) landMask[p] = keep.has(label[p]) ? 1 : 0;
// Fill lakes/holes: sea pockets that do not touch the border become land.
{
  const sea = Uint8Array.from(landMask, (v) => 1 - v);
  const { label: sl } = components(sea);
  const border = new Set();
  for (let x = 0; x < W; x++) { border.add(sl[x]); border.add(sl[(H - 1) * W + x]); }
  for (let y = 0; y < H; y++) { border.add(sl[y * W]); border.add(sl[y * W + W - 1]); }
  for (let p = 0; p < N; p++) if (sea[p] && !border.has(sl[p])) landMask[p] = 1;
}

const brown = blur(Float32Array.from({ length: N }, (_, p) => (R[p] - Bc[p]) / Math.max(R[p], G[p], Bc[p], 1e-3)), 10);
const regionOf = new Uint8Array(N);
const byKey = Object.fromEntries(CONFIG.regions.map((r) => [r.key, r]));
const islandOf = (key) => label[at(...byKey[key].seed)];
for (let p = 0; p < N; p++) {
  if (!landMask[p]) continue;
  const l = label[p];
  if (l === islandOf("nivara")) regionOf[p] = byKey.nivara.id;
  else if (l === islandOf("veyra")) regionOf[p] = byKey.veyra.id;
  else regionOf[p] = brown[p] > CONFIG.desertThreshold ? byKey.novaris.id : byKey["the-void"].id;
}
// Majority smoothing so the Void/Novaris border has no specks.
for (let iter = 0; iter < 2; iter++) {
  for (const key of ["the-void", "novaris"]) {
    const soft = blur(Float32Array.from(regionOf, (v) => (v === byKey[key].id ? 1 : 0)), 4);
    const other = key === "the-void" ? byKey.novaris.id : byKey["the-void"].id;
    for (let p = 0; p < N; p++) if (regionOf[p] === other && soft[p] > 0.6) regionOf[p] = byKey[key].id;
  }
}
console.log("\nregion centroids (paste into lib/content/regions.ts `position`):");
for (const r of CONFIG.regions) {
  let sx = 0, sy = 0, n = 0;
  for (let p = 0; p < N; p++) if (regionOf[p] === r.id) { sx += p % W; sy += (p / W) | 0; n++; }
  console.log(`  ${r.key.padEnd(9)} { x: ${(sx / n / W).toFixed(3)}, y: ${(sy / n / H).toFixed(3)} }  (${((n / N) * 100).toFixed(1)}% of map)`);
}

// --- 4. Heightmap -------------------------------------------------------------
const coastDist = distanceInside(landMask);
const Yb = blur(Y, 10);
// Two relief bands taken from the painting's own shading: a medium band for
// mountain masses and a fine one for single ridges and rims.
const Y3 = blur(Y, 3);
const Y14 = blur(Y, 14);
const midBand = blur(Float32Array.from(Y3, (v, p) => v - Y14[p]), 1);
const fineBand = blur(Float32Array.from(Y, (v, p) => v - Y3[p]), 0.8);
const detail = Float32Array.from(midBand, (v, p) => v * 1.25 + fineBand[p] * CONFIG.fineDetail);
const weight = Object.fromEntries(
  CONFIG.regions.map((r) => [r.key, blur(Float32Array.from(regionOf, (v) => (v === r.id ? 1 : 0)), 6)]),
);
// Veyra's ridge: the grey/white rock among the green.
const ridge = blur(Float32Array.from({ length: N }, (_, p) => (regionOf[p] === byKey.veyra.id && SAT[p] < 0.24 ? 1 : 0)), 9);
const T = CONFIG.terrain;

const height = new Float32Array(N);
for (let p = 0; p < N; p++) {
  if (!landMask[p]) continue;
  const d = coastDist[p], det = detail[p];
  const shore = (w) => smooth(0, w, d);
  const hN = T.nivara.base * shore(T.nivara.shoreWidth) + det * T.nivara.detail * shore(12) + T.nivara.brightBoost * smooth(0.55, 0.88, Yb[p]) * shore(30);
  const hV = T.veyra.base * shore(T.veyra.shoreWidth) + ridge[p] * T.veyra.ridge + det * T.veyra.detail * (0.4 + ridge[p] * 2);
  const hVo = T["the-void"].base * shore(T["the-void"].shoreWidth) + det * T["the-void"].detail * shore(10);
  const hNo = T.novaris.base * shore(T.novaris.shoreWidth) + det * T.novaris.detail * shore(12);
  const wN = weight.nivara[p], wV = weight.veyra[p], wVo = weight["the-void"][p], wNo = weight.novaris[p];
  const wsum = wN + wV + wVo + wNo || 1;
  let h = (hN * wN + hV * wV + hVo * wVo + hNo * wNo) / wsum;
  h = Math.max(h, CONFIG.coastLift * smooth(0, 3, d));
  height[p] = h;
}
// Craters: a bowl with a raised rim.
for (const c of CONFIG.craters) {
  const r = c.r * W, cx = c.x * W, cy = c.y * H;
  for (let y = Math.floor(cy - r * 1.6); y <= cy + r * 1.6; y++)
    for (let x = Math.floor(cx - r * 1.6); x <= cx + r * 1.6; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const p = y * W + x;
      if (!landMask[p]) continue;
      const t = Math.hypot(x - cx, y - cy) / r;
      const bowl = t < 1 ? -(1 - t * t) : 0;
      const rim = 0.35 * Math.exp(-(((t - 1) / 0.18) ** 2));
      height[p] += c.depth * (bowl + rim);
    }
}
// Soft at the coast, crisper inland.
const softH = blur(height, CONFIG.blurSigma);
const crispH = blur(height, CONFIG.inlandBlurSigma);
const finalH = Float32Array.from(softH, (v, p) => {
  const k = smooth(0, CONFIG.inlandBlend, coastDist[p]);
  return v + (crispH[p] - v) * k;
});
// Keep the sea exactly flat at zero.
const seaSoft = blur(Float32Array.from(landMask), 1);
const hmap = Buffer.alloc(N);
let maxH = 0;
for (let p = 0; p < N; p++) maxH = Math.max(maxH, finalH[p] * seaSoft[p]);
for (let p = 0; p < N; p++) hmap[p] = Math.round(clamp01((finalH[p] * seaSoft[p]) / maxH) * 255);
await sharp(hmap, { raw: { width: W, height: H, channels: 1 } }).png({ compressionLevel: 9 }).toFile(path.join(MAP_DIR, "heightmap.png"));
console.log(`\nheightmap peak ${maxH.toFixed(3)} (normalised to 255)`);

// --- 5. Normal map ------------------------------------------------------------
// displacementMap moves vertices but leaves normals pointing straight up, so
// light would not reveal the relief. This tangent-space normal map does.
// `normalStrength` matches the default DISPLACEMENT_SCALE (0.9) on a 10-unit
// map; the scene rescales normalScale when the displacement scale changes.
{
  const hn = new Float32Array(N);
  // From the float heights, not the 8-bit PNG, so slopes carry no banding.
  for (let p = 0; p < N; p++) hn[p] = clamp01((finalH[p] * seaSoft[p]) / maxH);
  const s = CONFIG.normalStrength;
  const nmap = Buffer.alloc(N * 3);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const l = hn[y * W + Math.max(0, x - 1)], r = hn[y * W + Math.min(W - 1, x + 1)];
      const u = hn[Math.max(0, y - 1) * W + x], d = hn[Math.min(H - 1, y + 1) * W + x];
      // Tangent space: +x = image right, +y = image up.
      let nx = -((r - l) / 2) * s, ny = ((d - u) / 2) * s, nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len; ny /= len; nz /= len;
      const p = (y * W + x) * 3;
      nmap[p] = Math.round((nx * 0.5 + 0.5) * 255);
      nmap[p + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      nmap[p + 2] = Math.round((nz * 0.5 + 0.5) * 255);
    }
  await sharp(nmap, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 90, effort: 6 }).toFile(path.join(MAP_DIR, "normalmap.webp"));
}

// --- 6. Region mask ------------------------------------------------------------
const mask = Buffer.alloc(N);
for (let p = 0; p < N; p++) mask[p] = regionOf[p] * 50;
await sharp(mask, { raw: { width: W, height: H, channels: 1 } }).png({ compressionLevel: 9 }).toFile(path.join(MAP_DIR, "region-mask.png"));

// --- 7. Character depth maps ---------------------------------------------------
// The busts are flat drawings. A depth that rises from the silhouette edge to a
// rounded plateau gives the hologram plane some body when it is displaced.
{
  const dir = path.join(ROOT, CONFIG.characterDir);
  const outDir = path.join(MAP_DIR, "characters");
  await mkdir(outDir, { recursive: true });
  const files = existsSync(dir) ? (await readdir(dir)).filter((f) => /\.(png|webp)$/i.test(f)) : [];
  for (const file of files) {
    const size = CONFIG.characterDepthSize;
    const { data: a } = await sharp(path.join(dir, file))
      .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .ensureAlpha()
      .extractChannel(3)
      .raw()
      .toBuffer({ resolveWithObject: true });
    // Distance inside the silhouette, on the small canvas.
    const n = size * size;
    const d = new Float32Array(n);
    for (let i = 0; i < n; i++) d[i] = a[i] > 127 ? 1e6 : 0;
    for (let pass = 0; pass < 2; pass++)
      for (let k = 0; k < n; k++) {
        const i = pass ? n - 1 - k : k;
        if (!d[i]) continue;
        const x = i % size, y = (i / size) | 0, step = pass ? 1 : -1;
        const nx = x + step, ny = y + step;
        if (nx >= 0 && nx < size) d[i] = Math.min(d[i], d[y * size + nx] + 1);
        if (ny >= 0 && ny < size) d[i] = Math.min(d[i], d[ny * size + x] + 1);
      }
    const R = (CONFIG.characterDepthRadius * size) / 640;
    const out = Buffer.alloc(n);
    for (let i = 0; i < n; i++) {
      const t = Math.min(1, d[i] / R);
      out[i] = Math.round(Math.sqrt(1 - (1 - t) * (1 - t)) * 255);
    }
    const name = file.replace(/\.(png|webp)$/i, "");
    await sharp(out, { raw: { width: size, height: size, channels: 1 } })
      .blur(2)
      .webp({ quality: 85 })
      .toFile(path.join(outDir, `${name}-depth.webp`));
  }
  console.log(`character depth maps: ${files.length}`);
}

// --- 8. Region key art ------------------------------------------------------------
{
  const art = CONFIG.regionArt;
  const outDir = path.join(ROOT, "public", "images", "regions");
  await mkdir(outDir, { recursive: true });
  let count = 0;
  for (const [id, file] of Object.entries(art.files)) {
    const from = path.join(ROOT, art.sourceDir, file);
    if (!existsSync(from)) {
      console.warn(`region art missing: ${file}`);
      continue;
    }
    await sharp(from).resize({ width: art.width, withoutEnlargement: true }).webp({ quality: art.quality, effort: 6 }).toFile(path.join(outDir, `${id}.webp`));
    count++;
  }
  console.log(`region art: ${count}`);
}

console.log("\nwrote public/map/{world-of-vanth.clean.webp, heightmap.png, normalmap.webp, region-mask.png, icons/*.webp, characters/*}, public/images/regions/*");
