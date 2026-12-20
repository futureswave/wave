"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import type { Region } from "@/lib/content/regions";
import { DISPLACEMENT_SCALE, REGION_FX, uvToWorld } from "./config";
import type { Sampler } from "./sampler";

type FxProps = {
  regions: Region[];
  maskAt: Sampler;
  heightAt: Sampler;
  timeRef: { current: number };
  low: boolean;
};

/** Seeded random, so the effects look the same on every visit. */
function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Random points inside a region (by its mask index), with the ground height under each. */
function sampleRegion(maskIndex: number, count: number, maskAt: Sampler, heightAt: Sampler, seed: number) {
  const rand = rng(seed);
  const pos = new Float32Array(count * 3);
  let n = 0;
  for (let tries = 0; n < count && tries < count * 200; tries++) {
    const u = rand(), v = rand();
    if (Math.round((maskAt(u, v) * 255) / 50) !== maskIndex) continue;
    const [x, z] = uvToWorld(u, v);
    pos.set([x, heightAt(u, v) * DISPLACEMENT_SCALE, z], n * 3);
    n++;
  }
  return pos.subarray(0, n * 3);
}

type Kind = "snow" | "motes" | "dust";

const MOTION: Record<Kind, string> = {
  // Falls from `height` above the ground, sways a little, then starts again.
  snow: `
    float h = uHeight;
    float y = mod(aSeed.x * h - uTime * uSpeed, h);
    p.y += y;
    p.x += sin(uTime * 0.7 + aSeed.y * 20.0) * 0.06;
    p.z += cos(uTime * 0.5 + aSeed.x * 17.0) * 0.05;
    vFade = smoothstep(0.0, 0.15, y / h) * (1.0 - smoothstep(0.75, 1.0, y / h));
  `,
  // Rises slowly from the craters and fades out.
  motes: `
    float h = uHeight;
    float y = mod(aSeed.x * h + uTime * uSpeed, h);
    p.y += 0.04 + y;
    p.x += sin(uTime * 0.3 + aSeed.y * 9.0) * 0.08;
    vFade = sin(3.14159 * y / h);
  `,
  // Low drifting dust, swept back and forth by the wind.
  dust: `
    p.y += 0.04 + aSeed.x * uHeight;
    p.x += sin(uTime * uSpeed + aSeed.y * 30.0) * 0.35;
    p.z += cos(uTime * uSpeed * 0.7 + aSeed.x * 17.0) * 0.25;
    vFade = 0.55 + 0.45 * sin(uTime * 1.3 + aSeed.y * 40.0);
  `,
};

function ParticleField({
  kind,
  positions,
  color,
  size,
  opacity,
  height,
  speed,
  timeRef,
}: {
  kind: Kind;
  positions: Float32Array;
  color: string;
  size: number;
  opacity: number;
  height: number;
  speed: number;
  timeRef: { current: number };
}) {
  const viewportH = useThree((s) => s.size.height * s.viewport.dpr);
  const { geometry, material } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const count = positions.length / 3;
    const seeds = new Float32Array(count * 2);
    const rand = rng(count * 7 + kind.length);
    for (let i = 0; i < seeds.length; i++) seeds[i] = rand();
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 2));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: kind === "dust" ? THREE.NormalBlending : THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: size },
        uViewportH: { value: 800 },
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: opacity },
        uHeight: { value: height },
        uSpeed: { value: speed },
      },
      vertexShader: /* glsl */ `
        attribute vec2 aSeed;
        uniform float uTime, uSize, uViewportH, uHeight, uSpeed;
        varying float vFade;
        void main() {
          vec3 p = position;
          ${MOTION[kind]}
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * (0.6 + aSeed.y * 0.8) * projectionMatrix[1][1] * uViewportH * 0.5 / -mv.z;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vFade;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d) * vFade * uOpacity;
          if (a < 0.01) discard;
          gl_FragColor = vec4(uColor, a);
          #include <colorspace_fragment>
        }
      `,
    });
    return { geometry: g, material: m };
  }, [positions, kind, color, size, opacity, height, speed]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(() => {
    material.uniforms.uTime.value = timeRef.current;
    material.uniforms.uViewportH.value = viewportH;
  });

  return <points geometry={geometry} material={material} renderOrder={5} raycast={() => null} />;
}

/** A small flock circling over a region. Each bird is a V of two triangles. */
function Birds({
  center,
  ground,
  count,
  height,
  speed,
  span,
  timeRef,
}: {
  center: [number, number];
  ground: number;
  count: number;
  height: number;
  speed: number;
  span: number;
  timeRef: { current: number };
}) {
  const { geometry, material } = useMemo(() => {
    // front, left tip, back, | front, back, right tip
    const shape = [
      [0, 0, 0.5, 0],
      [-1, 0, -0.35, 1],
      [0, 0, -0.15, 0],
      [0, 0, 0.5, 0],
      [0, 0, -0.15, 0],
      [1, 0, -0.35, 1],
    ];
    const pos = new Float32Array(count * 6 * 3);
    const wing = new Float32Array(count * 6);
    const bird = new Float32Array(count * 6);
    for (let b = 0; b < count; b++)
      shape.forEach(([x, y, z, w], k) => {
        const i = b * 6 + k;
        pos.set([x * span, y, z * span], i * 3);
        wing[i] = w;
        bird[i] = b;
      });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aWing", new THREE.BufferAttribute(wing, 1));
    g.setAttribute("aBird", new THREE.BufferAttribute(bird, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uCenter: { value: new THREE.Vector3(center[0], ground + height, center[1]) },
        uSpeed: { value: speed },
        uSpan: { value: span },
      },
      vertexShader: /* glsl */ `
        attribute float aWing;
        attribute float aBird;
        uniform float uTime, uSpeed, uSpan;
        uniform vec3 uCenter;
        float h(float n) { return fract(sin(n * 91.7) * 43758.5453); }
        void main() {
          float phase = h(aBird) * 6.2832;
          float radius = 0.45 + h(aBird + 3.0) * 0.6;
          float sp = uSpeed * (0.8 + h(aBird + 7.0) * 0.4);
          float ang = uTime * sp + phase;
          vec3 c = uCenter + vec3(cos(ang) * radius, sin(uTime * 0.5 + phase) * 0.08 + h(aBird + 11.0) * 0.25, sin(ang) * radius * 0.7);
          // Face along the path.
          float heading = atan(-sin(ang), cos(ang) * 0.7);
          vec3 p = position;
          p.y += aWing * sin(uTime * 9.0 + phase * 5.0) * uSpan * 0.6;
          float cs = cos(heading), sn = sin(heading);
          p = vec3(p.x * cs + p.z * sn, p.y, -p.x * sn + p.z * cs);
          gl_Position = projectionMatrix * viewMatrix * vec4(c + p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        void main() {
          gl_FragColor = vec4(0.09, 0.11, 0.12, 0.85);
          #include <colorspace_fragment>
        }
      `,
    });
    return { geometry: g, material: m };
  }, [center, ground, count, height, speed, span]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(() => {
    material.uniforms.uTime.value = timeRef.current;
  });

  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={5} raycast={() => null} />;
}

/** Snow on Nivara, birds over Veyra, rising motes in The Void, dust in Novaris. */
export function RegionFx({ regions, maskAt, heightAt, timeRef, low }: FxProps) {
  const scale = low ? 0.5 : 1;
  const byId = (id: string) => regions.find((r) => r.id === id);

  const fields = useMemo(() => {
    const out: { kind: Kind; positions: Float32Array; color: string; size: number; opacity: number; height: number; speed: number }[] = [];
    const add = (kind: Kind, cfg: { region: string; count: number; height: number; speed: number; size: number }, color: string, opacity: number, seed: number) => {
      const r = regions.find((x) => x.id === cfg.region);
      if (!r?.maskIndex) return;
      const positions = sampleRegion(r.maskIndex, Math.round(cfg.count * scale), maskAt, heightAt, seed);
      out.push({ kind, positions, color, size: cfg.size, opacity, height: cfg.height, speed: cfg.speed });
    };
    add("snow", REGION_FX.snow, "#ffffff", 0.85, 11);
    add("motes", REGION_FX.motes, "#cfd3e6", 0.55, 23);
    add("dust", REGION_FX.dust, "#d9a566", 0.22, 37);
    return out;
  }, [regions, maskAt, heightAt, scale]);

  const veyra = byId(REGION_FX.birds.region);
  const birdCenter = useMemo<[number, number] | null>(
    () => (veyra ? uvToWorld(veyra.position.x, veyra.position.y) : null),
    [veyra],
  );

  return (
    <>
      {fields.map((f) => (
        <ParticleField key={f.kind} {...f} timeRef={timeRef} />
      ))}
      {veyra && birdCenter && (
        <Birds
          center={birdCenter}
          ground={heightAt(veyra.position.x, veyra.position.y) * DISPLACEMENT_SCALE}
          count={Math.round(REGION_FX.birds.count * scale)}
          height={REGION_FX.birds.height}
          speed={REGION_FX.birds.speed}
          span={REGION_FX.birds.span}
          timeRef={timeRef}
        />
      )}
    </>
  );
}
