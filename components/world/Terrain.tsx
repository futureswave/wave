"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { ATMOSPHERE, DISPLACEMENT_SCALE, MAP_SIZE, NORMALMAP_BAKED_SCALE, NORMAL_INTENSITY } from "./config";
import { NOISE_GLSL } from "./glsl";

type TerrainProps = {
  colorMap: THREE.Texture;
  heightMap: THREE.Texture;
  normalMap: THREE.Texture;
  maskMap: THREE.Texture;
  segments: number;
  shadows: boolean;
  /** Seconds, shared with the clouds so their shadows line up. */
  timeRef: { current: number };
  /** maskIndex of the region to tint, or 0 for none. */
  highlight: number;
  highlightColor: string;
  /** 1 for hover, lower for a selected region that is already in focus. */
  highlightStrength?: number;
  onHoverUv: (uv: THREE.Vector2 | null, e: ThreeEvent<PointerEvent>) => void;
  onClickUv: (uv: THREE.Vector2, e: ThreeEvent<MouseEvent>) => void;
};

/**
 * The painted map on a dense plane, lifted by heightmap.png. The region mask
 * is sampled in the fragment shader to tint the hovered region.
 */
export function Terrain({
  colorMap,
  heightMap,
  normalMap,
  maskMap,
  segments,
  shadows,
  timeRef,
  highlight,
  highlightColor,
  highlightStrength = 1,
  onHoverUv,
  onClickUv,
}: TerrainProps) {
  const uniforms = useMemo(
    () => ({
      uMask: { value: maskMap },
      uRegion: { value: 0 },
      uAmount: { value: 0 },
      uTint: { value: new THREE.Color(highlightColor) },
      uTime: { value: 0 },
      uCloudShadow: { value: ATMOSPHERE.cloudShadow },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [maskMap],
  );
  const target = useRef({ region: 0, strength: 1 });

  useEffect(() => {
    if (highlight) {
      uniforms.uRegion.value = highlight;
      uniforms.uTint.value.set(highlightColor);
    }
    target.current.region = highlight;
    target.current.strength = highlightStrength;
  }, [highlight, highlightColor, highlightStrength, uniforms]);

  useFrame((_, dt) => {
    const goal = target.current.region ? target.current.strength : 0;
    uniforms.uAmount.value = THREE.MathUtils.damp(uniforms.uAmount.value, goal, 8, dt);
    uniforms.uTime.value = timeRef.current;
  });

  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      map: colorMap,
      displacementMap: heightMap,
      displacementScale: DISPLACEMENT_SCALE,
      normalMap,
      normalScale: new THREE.Vector2(1, 1).multiplyScalar((DISPLACEMENT_SCALE / NORMALMAP_BAKED_SCALE) * NORMAL_INTENSITY),
      roughness: 0.95,
      metalness: 0,
    });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform sampler2D uMask;
          uniform float uRegion;
          uniform float uAmount;
          uniform vec3 uTint;
          uniform float uTime;
          uniform float uCloudShadow;
          ${NOISE_GLSL}`,
        )
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
          {
            // World XZ of this texel; clouds sit up-sun of it (sun is to the NW).
            vec2 world = vec2(vMapUv.x - 0.5, 0.5 - vMapUv.y) * ${MAP_SIZE.toFixed(1)};
            vec2 cloudAt = world + vec2(-6.0, -5.0) * (${(ATMOSPHERE.cloudHeight / 9).toFixed(4)});
            diffuseColor.rgb *= 1.0 - uCloudShadow * cloudDensity(cloudAt, uTime);
          }`,
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          {
            float rid = floor(texture2D(uMask, vMapUv).r * 255.0 / 50.0 + 0.5);
            float inRegion = 1.0 - step(0.5, abs(rid - uRegion));
            float pulse = 0.85 + 0.15 * sin(uTime * 2.4);
            totalEmissiveRadiance += uTint * inRegion * uAmount * 0.16 * pulse;
          }`,
        );
    };
    return m;
  }, [colorMap, heightMap, normalMap, uniforms]);

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh
      rotation-x={-Math.PI / 2}
      material={material}
      castShadow={shadows}
      receiveShadow={shadows}
      onPointerMove={(e) => e.uv && onHoverUv(e.uv, e)}
      onPointerOut={(e) => onHoverUv(null, e)}
      onClick={(e) => {
        // Ignore the click that ends an orbit drag.
        if (e.delta > 6 || !e.uv) return;
        onClickUv(e.uv, e);
      }}
    >
      <planeGeometry args={[MAP_SIZE, MAP_SIZE, segments, segments]} />
    </mesh>
  );
}
