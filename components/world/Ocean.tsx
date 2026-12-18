"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { MAP_SIZE, WATER_LEVEL } from "./config";

const SIZE = MAP_SIZE * 7;

/**
 * A large, quiet water sheet just above sea level. Over the painted map it is
 * mostly clear, letting the painting's own sea show with a slow shimmer; past
 * the map's edge it becomes the deep sea colour of the painting and finally
 * fades into the page background, so the map has no hard border.
 */
export function Ocean({ background }: { background: string }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uDeep: { value: new THREE.Color("#1d3d5c") },
          uLight: { value: new THREE.Color("#4f86b0") },
          uBg: { value: new THREE.Color(background) },
          uHalf: { value: MAP_SIZE / 2 },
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
          uniform vec3 uBg;
          uniform float uHalf;
          varying vec2 vPos;

          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float noise(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
          }

          void main() {
            vec2 p = vPos;
            float t = uTime * 0.06;
            float n = noise(p * 1.3 + vec2(t, -t * 0.7)) * 0.6 + noise(p * 3.1 - vec2(t * 1.4, t)) * 0.4;
            float glint = smoothstep(0.72, 0.95, n) * 0.5;

            float edge = max(abs(p.x), abs(p.y));
            // 0 over the map, 1 beyond its border.
            // Wide blend so the painting's darker border melts into open water.
            float outside = smoothstep(uHalf - 1.4, uHalf + 0.1, edge);
            vec3 sea = mix(uDeep, uLight, glint * mix(0.5, 0.15, outside));
            float alpha = mix(0.1 + glint * 0.16, 1.0, outside);

            // Fade into the page background far away.
            float far = smoothstep(uHalf * 1.4, uHalf * 3.2, length(p));
            vec3 col = mix(sea, uBg, far);

            gl_FragColor = vec4(col, alpha);
            #include <colorspace_fragment>
          }
        `,
      }),
    [background],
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
