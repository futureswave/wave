import type * as THREE from "three";

/** Reads one channel of a loaded texture's image on the CPU, by map UV (top-left origin). */
export type Sampler = (u: number, v: number) => number;

export function createSampler(texture: THREE.Texture): Sampler {
  const image = texture.image as CanvasImageSource & { width: number; height: number };
  const w = image.width;
  const h = image.height;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return () => 0;
  ctx.drawImage(image, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;
  return (u, v) => {
    const x = Math.min(w - 1, Math.max(0, Math.round(u * (w - 1))));
    const y = Math.min(h - 1, Math.max(0, Math.round(v * (h - 1))));
    return data[(y * w + x) * 4] / 255;
  };
}
