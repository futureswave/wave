// Tunables for the /world 3D map. World units: the map is MAP_SIZE wide,
// centred on the origin, lying on the XZ plane (north = -Z).

/** Width/depth of the terrain plane in world units. */
export const MAP_SIZE = 10;

/**
 * Peak terrain height in world units (white in heightmap.png). Raise for more
 * dramatic relief, lower for a flatter map. The normal map is rescaled to match.
 */
export const DISPLACEMENT_SCALE = 0.9;
/** The DISPLACEMENT_SCALE normalmap.webp was baked for (scripts/build-world-map.mjs). */
export const NORMALMAP_BAKED_SCALE = 0.9;

/** Water surface height. Sea in the heightmap is 0, coasts start just above. */
export const WATER_LEVEL = 0.02;

/** How far above the terrain a marker floats. */
export const MARKER_HOVER_HEIGHT = 0.6;

/** Signature blue of the sigils in the painting. */
export const SIGIL_BLUE = "#5B6CFF";

export const TEXTURES = {
  color: "/map/world-of-vanth.clean.webp",
  height: "/map/heightmap.png",
  normal: "/map/normalmap.webp",
  mask: "/map/region-mask.png",
} as const;

export const CAMERA = {
  fov: 40,
  /** Where the intro flight starts: high above, looking straight down. */
  introFrom: [0, 20, 0.01] as const,
  /** The "hero" overview: tilted, slightly south of centre. */
  overview: { position: [0, 9.5, 8.2] as const, target: [0, 0, 0.4] as const },
  /** Offset from a region's marker when focusing it. */
  focusOffset: [0, 4.3, 4.1] as const,
  minDistance: 2.4,
  maxDistance: 16,
  /** Radians from straight down. Max keeps the camera above the horizon. */
  minPolarAngle: 0.12,
  maxPolarAngle: 1.12,
  /** Orbit target is clamped to this square (|x|, |z|). */
  panLimit: 4.4,
  introDuration: 2.6,
  flyDuration: 1.4,
} as const;

/** Map UV (0..1, top-left origin) to world XZ. */
export function uvToWorld(u: number, v: number): [number, number] {
  return [(u - 0.5) * MAP_SIZE, (v - 0.5) * MAP_SIZE];
}
