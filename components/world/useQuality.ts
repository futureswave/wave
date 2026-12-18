export type Quality = {
  low: boolean;
  /** Device-pixel-ratio range handed to the Canvas. */
  dpr: [number, number];
  /** Terrain plane segments per side. */
  segments: number;
  bloom: boolean;
};

const HIGH: Quality = { low: false, dpr: [1, 2], segments: 512, bloom: true };
const LOW: Quality = { low: true, dpr: [1, 1.5], segments: 256, bloom: false };

/**
 * Rough device class, decided once on mount. Phones and low-core / low-memory
 * machines get fewer segments, a lower dpr cap and no bloom. The scene's
 * PerformanceMonitor can still step down further at runtime.
 */
export function detectQuality(): Quality {
  if (typeof window === "undefined") return HIGH;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const weak = cores <= 2 || memory <= 2 || (coarse && (cores <= 6 || memory <= 4));
  return weak ? LOW : HIGH;
}
