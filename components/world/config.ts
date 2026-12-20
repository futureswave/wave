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
  focusOffset: [0, 4.6, 4.4] as const,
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

/** Extra strength on top of the baked normal map. 1 = as baked. */
export const NORMAL_INTENSITY = 1.35;

/** Sun shadows (high quality only). */
export const SHADOWS = { mapSize: 2048, bias: -0.0004, normalBias: 0.02 } as const;

/** Atmosphere: drifting cloud shadows on the land, cloud wisps above, fog. */
export const ATMOSPHERE = {
  /** Max darkening of the land under a cloud (0..1). */
  cloudShadow: 0.14,
  /** Cloud layers above the map. */
  cloudLayers: 3,
  cloudHeight: 2.4,
  /** Peak opacity of a wisp. */
  cloudOpacity: 0.32,
  /** Camera distance at which wisps have fully faded out (close-ups stay clear). */
  cloudFadeNear: 5,
  fogColor: "#0a1420",
  fogDensity: 0.022,
} as const;

/** Per-region ambient effects. Counts are halved on low-power devices. */
export const REGION_FX = {
  snow: { region: "nivara", count: 700, height: 2.6, speed: 0.35, size: 0.028 },
  birds: { region: "veyra", count: 14, height: 1.35, speed: 0.22, span: 0.07 },
  motes: { region: "the-void", count: 260, height: 1.6, speed: 0.08, size: 0.04 },
  dust: { region: "novaris", count: 320, height: 0.55, speed: 0.25, size: 0.1 },
} as const;

/** Character holograms beside each region's marker. */
export const HOLOGRAM = {
  /** Offset (world units) from the marker to the hologram base. */
  offset: [0.95, 0, -0.3] as const,
  /** Bust size (world units, square). */
  size: 0.95,
  /** Gap between the two busts. */
  gap: 0.04,
  /** Relief from the depth map, toward the camera. */
  depth: 0.16,
  beamHeight: 1.1,
  /** Share of the camera's pitch the busts lean back by (0 = upright). */
  tilt: 0.55,
} as const;
