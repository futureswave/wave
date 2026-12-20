"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { ATMOSPHERE, MAP_SIZE } from "./config";
import { NOISE_GLSL } from "./glsl";

/**
 * Thin cloud wisps drifting over the map. They use the same cloud field as the
 * terrain's cloud shadows. Wisps fade out near the camera, so a close-up of a
 * region is never covered.
 */
export function Clouds({ timeRef }: { timeRef: { current: number } }) {
  const layers = useMemo(
    () =>
      Array.from({ length: ATMOSPHERE.cloudLayers }, (_, i) => {
        const material = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: {
            uTime: { value: 0 },
            uOpacity: { value: ATMOSPHERE.cloudOpacity * (1 - i * 0.22) },
            uFadeNear: { value: ATMOSPHERE.cloudFadeNear },
            uHalf: { value: MAP_SIZE * 0.75 },
            uShift: { value: i * 0.9 },
          },
          vertexShader: /* glsl */ `
            varying vec3 vWorld;
            void main() {
              vec4 w = modelMatrix * vec4(position, 1.0);
              vWorld = w.xyz;
              gl_Position = projectionMatrix * viewMatrix * w;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform float uTime;
            uniform float uOpacity;
            uniform float uFadeNear;
            uniform float uHalf;
            uniform float uShift;
            varying vec3 vWorld;
            ${NOISE_GLSL}
            void main() {
              float d = cloudDensity(vWorld.xz + uShift, uTime);
              // Wispy breakup inside each cloud.
              d *= 0.6 + 0.4 * vFbm(vWorld.xz * 0.9 + uTime * 0.02 + uShift);
              float edge = 1.0 - smoothstep(uHalf * 0.7, uHalf, max(abs(vWorld.x), abs(vWorld.z)));
              float camFade = smoothstep(uFadeNear * 0.6, uFadeNear * 1.6, distance(cameraPosition, vWorld));
              float a = d * edge * camFade * uOpacity;
              if (a < 0.003) discard;
              gl_FragColor = vec4(vec3(0.92, 0.95, 1.0), a);
              #include <colorspace_fragment>
            }
          `,
        });
        return { material, y: ATMOSPHERE.cloudHeight + i * 0.18 };
      }),
    [],
  );

  useFrame(() => {
    for (const l of layers) l.material.uniforms.uTime.value = timeRef.current;
  });

  return (
    <>
      {layers.map((l, i) => (
        <mesh
          key={i}
          rotation-x={-Math.PI / 2}
          position-y={l.y}
          material={l.material}
          renderOrder={6 + i}
          // Never intercept hover / clicks meant for the map.
          raycast={() => null}
        >
          <planeGeometry args={[MAP_SIZE * 1.5, MAP_SIZE * 1.5, 1, 1]} />
        </mesh>
      ))}
    </>
  );
}
