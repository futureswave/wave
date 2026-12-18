"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Billboard, Float, Html } from "@react-three/drei";
import type { Region } from "@/lib/content/regions";
import { MARKER_HOVER_HEIGHT, SIGIL_BLUE, uvToWorld } from "./config";

type MarkerProps = {
  region: Region;
  icon: THREE.Texture;
  /** Terrain height (world units) under the marker. */
  ground: number;
  hovered: boolean;
  selected: boolean;
  dimmed: boolean;
  onHover: (id: string | null) => void;
  onActivate: (id: string, e: ThreeEvent<MouseEvent>) => void;
};

const blue = new THREE.Color(SIGIL_BLUE);

/**
 * A floating sigil above a region: the painting's own blue icon on a
 * billboard, a halo ring on the ground and a thin beam between them. Colours
 * above 1.0 (toneMapped off) are what the bloom pass picks up.
 */
export function RegionMarker({ region, icon, ground, hovered, selected, dimmed, onHover, onActivate }: MarkerProps) {
  const [x, z] = uvToWorld(region.position.x, region.position.y);
  const lift = MARKER_HOVER_HEIGHT;

  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const iconMat = useRef<THREE.MeshBasicMaterial>(null);
  const ringMat = useRef<THREE.MeshBasicMaterial>(null);
  const beamMat = useRef<THREE.MeshBasicMaterial>(null);
  const haloMat = useRef<THREE.MeshBasicMaterial>(null);
  const active = hovered || selected;

  const beamGeometry = useMemo(() => new THREE.CylinderGeometry(0.006, 0.006, lift, 6, 1, true), [lift]);
  useEffect(() => () => beamGeometry.dispose(), [beamGeometry]);

  useFrame((state, dt) => {
    const s = hovered ? 1.28 : selected ? 1.1 : 1;
    if (group.current) {
      const g = group.current.scale.x;
      group.current.scale.setScalar(THREE.MathUtils.damp(g, s, 10, dt));
    }
    // The sigil keeps its true colours (<= 1, no bloom); the halo behind it
    // carries the HDR glow, so the blue stays blue instead of blowing to white.
    if (iconMat.current) {
      iconMat.current.opacity = THREE.MathUtils.damp(iconMat.current.opacity, dimmed ? 0.45 : 1, 8, dt);
    }
    if (haloMat.current) {
      const glow = active ? 2.0 : dimmed ? 0.6 : 1.4;
      const current = haloMat.current.userData.glow ?? 1.6;
      const next = THREE.MathUtils.damp(current, glow, 8, dt);
      haloMat.current.userData.glow = next;
      haloMat.current.color.copy(blue).multiplyScalar(next);
      haloMat.current.opacity = dimmed ? 0.2 : active ? 0.5 : 0.35;
    }
    if (ring.current && ringMat.current) {
      const t = (state.clock.elapsedTime * 0.6 + region.position.x) % 1;
      ring.current.scale.setScalar(0.6 + t * 0.9);
      ringMat.current.opacity = (1 - t) * (dimmed ? 0.2 : active ? 0.9 : 0.55);
    }
    if (beamMat.current) beamMat.current.opacity = dimmed ? 0.15 : active ? 0.8 : 0.4;
  });

  // Touch has no hover: the first tap previews instead (see WorldScene).
  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.pointerType !== "touch") onHover(region.id);
  };
  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== "touch") onHover(null);
  };
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onActivate(region.id, e);
  };

  return (
    <group position={[x, ground, z]}>
      {/* Ground halo */}
      <mesh ref={ring} rotation-x={-Math.PI / 2} position-y={0.03} renderOrder={3}>
        <ringGeometry args={[0.2, 0.235, 48]} />
        <meshBasicMaterial
          ref={ringMat}
          color={blue.clone().multiplyScalar(2)}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Beam */}
      <mesh geometry={beamGeometry} position-y={lift / 2} renderOrder={3}>
        <meshBasicMaterial
          ref={beamMat}
          color={blue.clone().multiplyScalar(1.6)}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      <Float speed={1.6} rotationIntensity={0} floatIntensity={0.6} floatingRange={[-0.05, 0.08]}>
        <group ref={group} position-y={lift}>
          <Billboard>
            <mesh renderOrder={4} position-z={-0.01}>
              <circleGeometry args={[0.24, 48]} />
              <meshBasicMaterial ref={haloMat} transparent depthWrite={false} toneMapped={false} />
            </mesh>
            <mesh renderOrder={5}>
              <circleGeometry args={[0.22, 48]} />
              <meshBasicMaterial
                ref={iconMat}
                map={icon}
                transparent
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
            {/* Larger invisible hit area: easier to hover and to tap. */}
            <mesh onPointerOver={handleOver} onPointerOut={handleOut} onClick={handleClick}>
              <circleGeometry args={[0.38, 16]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </Billboard>

          {(hovered || selected) && (
            <Html center position={[0, 0.42, 0]} pointerEvents="none" zIndexRange={[20, 0]}>
              <div className="pointer-events-none whitespace-nowrap rounded-sm border border-[#5B6CFF]/50 bg-[#0a0a0a]/85 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.25em] text-white shadow-[0_0_24px_rgba(91,108,255,0.35)] backdrop-blur-sm">
                {region.name}
              </div>
            </Html>
          )}
        </group>
      </Float>
    </group>
  );
}
