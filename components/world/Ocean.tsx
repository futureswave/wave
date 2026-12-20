"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { DISPLACEMENT_SCALE, MAP_SIZE, WATER_LEVEL } from "./config";

const SIZE = MAP_SIZE * 7;

/**
 * A large, quiet water sheet just above sea level. Over the painted map it is
 * mostly clear, letting the painting's own sea show with a slow shimmer, plus
 * a lighter shallow band and a thin moving foam line along every coast (read
 * from the heightmap). Past the map's edge it becomes the deep sea colour of
 * the painting and finally fades into the page background.
 */
export function Ocean({ background, heightMap }: { background: string; heightMap: THREE.Texture }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uDeep: { value: new THREE.Color("#1d3d5c") },
          uLight: { value: new THREE.Color("#4f86b0") },
          uFoam: { value: new THREE.Color("#e8f4ff") },
          uBg: { value: new THREE.Color(background) },
          uHalf: { value: MAP_SIZE / 2 },
          uHeight: { value: heightMap },
          // Height (0..1 in the map) of the water surface.
          uWater: { value: WATER_LEVEL / DISPLACEMENT_SCALE },
        },
        vertexShader: /* glsl */ `
          varying vec2 vPos;
          void main() {
            vPos = position.xy;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uDeep;
          uniform vec3 uLight;
          uniform vec3 uFoam;
          uniform vec3 uBg;
          uniform float uHalf;
          uniform sampler2D uHeight;
          uniform float uWater;
          varying vec2 vPos;

          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float noise(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
          }

          // How much land is near this point of sea (0 = open water).
          float landNear(vec2 uv, float r) {
            float s = 0.0;
            for (int i = 0; i < 8; i++) {
              float a = float(i) * 0.7853982;
              vec2 q = uv + vec2(cos(a), sin(a)) * r;
              // The map's outermost texels are not sea-level clean: skip them.
              float inMap = step(0.006, min(min(q.x, q.y), min(1.0 - q.x, 1.0 - q.y)));
              s += step(uWater * 0.5, textureLod(uHeight, q, 1.0).r) * inMap;
            }
            return s / 8.0;
          }

          void main() {
            vec2 p = vPos;
            float t = uTime * 0.06;
            float n = noise(p * 1.3 + vec2(t, -t * 0.7)) * 0.6 + noise(p * 3.1 - vec2(t * 1.4, t)) * 0.4;
            float glint = smoothstep(0.72, 0.95, n) * 0.5;

            float edge = max(abs(p.x), abs(p.y));
            // 0 over the map, 1 beyond its border. Wide, so the painting's
            // darker border melts into open water.
            float outside = smoothstep(uHalf - 1.4, uHalf + 0.1, edge);
            vec3 sea = mix(uDeep, uLight, glint * mix(0.5, 0.15, outside));
            float alpha = mix(0.1 + glint * 0.16, 1.0, outside);

            // Coasts: shallow tint and a foam line that rolls toward the shore.
            vec2 uv = p / (uHalf * 2.0) + 0.5;
            if (outside < 0.99 && uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) {
              float near = landNear(uv, 0.006);
              float wide = landNear(uv, 0.016);
              float shallow = wide * (1.0 - outside);
              sea = mix(sea, uLight * 1.15, shallow * 0.35);
              alpha = max(alpha, shallow * 0.22);

              float waves = 0.5 + 0.5 * sin(wide * 9.0 - uTime * 1.6 + noise(p * 6.0) * 3.0);
              float foam = smoothstep(0.05, 0.4, near) * (0.55 + 0.45 * waves);
              foam *= 0.6 + 0.4 * noise(p * 14.0 + uTime * 0.3);
              sea = mix(sea, uFoam, foam * 0.8);
              alpha = max(alpha, foam * 0.75);
            }

            // Fade into the page background far away.
            float far = smoothstep(uHalf * 1.4, uHalf * 3.2, length(p));
            vec3 col = mix(sea, uBg, far);

            gl_FragColor = vec4(col, alpha);
            #include <colorspace_fragment>
          }
        `,
      }),
    [background, heightMap],
  );

  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt;
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={WATER_LEVEL} material={material} renderOrder={1}>
      <planeGeometry args={[SIZE, SIZE, 1, 1]} />
    </mesh>
  );
}
