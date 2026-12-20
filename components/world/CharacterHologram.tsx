"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Region } from "@/lib/content/regions";
import { HOLOGRAM, SIGIL_BLUE } from "./config";

type HologramProps = {
  region: Region;
  /** World position of the hologram base (on the ground). */
  position: [number, number, number];
  /** man, woman colour maps and their depth maps. */
  maps: { man: THREE.Texture; woman: THREE.Texture; manDepth: THREE.Texture; womanDepth: THREE.Texture };
  hovered: boolean;
  selected: boolean;
  dimmed: boolean;
  timeRef: { current: number };
  onHover: (id: string | null) => void;
  onActivate: (id: string, e: ThreeEvent<MouseEvent>) => void;
};

const blue = new THREE.Color(SIGIL_BLUE);
const tmp = new THREE.Vector3();

function bustMaterial(map: THREE.Texture, depth: THREE.Texture, seed: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: map },
      uDepth: { value: depth },
      uDepthScale: { value: HOLOGRAM.depth },
      uTime: { value: 0 },
      uGlow: { value: 1 },
      uDim: { value: 1 },
      uBlue: { value: blue.clone() },
      uSeed: { value: seed },
    },
    vertexShader: /* glsl */ `
      uniform sampler2D uDepth;
      uniform float uDepthScale;
      varying vec2 vUv;
      varying float vDepth;
      void main() {
        vUv = uv;
        float d = texture2D(uDepth, uv).r;
        vDepth = d;
        vec3 p = position + vec3(0.0, 0.0, d * uDepthScale);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uTime, uGlow, uDim, uSeed;
      uniform vec3 uBlue;
      varying vec2 vUv;
      varying float vDepth;
      void main() {
        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < 0.03) discard;
        float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
        // Keep the character's own colours, washed toward sigil blue.
        vec3 col = mix(tex.rgb, uBlue * (0.4 + lum), 0.25);
        // Scanlines rolling upward, and an occasional flicker.
        float scan = 0.95 + 0.05 * sin(vUv.y * 180.0 - uTime * 6.0);
        // A brighter band sweeps up the figure every few seconds.
        float sweep = smoothstep(0.06, 0.0, abs(vUv.y - fract(uTime * 0.18 + uSeed * 0.1))) * 0.35;
        float flick = 0.93 + 0.07 * step(0.97, fract(sin(floor(uTime * 12.0 + uSeed) * 12.9898) * 43758.5));
        // Edge glow where the relief falls off: the silhouette rim.
        float rim = 1.0 - smoothstep(0.0, 0.45, vDepth);
        col = col * scan * flick + uBlue * (rim * 1.3 + sweep) * uGlow;
        // The busts are cut by their frame at the bottom and left: fade those out.
        float fade = smoothstep(0.0, 0.32, vUv.y) * smoothstep(0.0, 0.1, vUv.x);
        float a = tex.a * fade * 0.92 * uDim;
        gl_FragColor = vec4(col * (0.85 + 0.25 * uGlow), a);
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * The region's Origin, man and woman, as a hologram rising from a beam of
 * light beside the marker. The plane turns around Y to face the camera and is
 * pushed out by a depth map, so the flat busts read as volume.
 */
export function CharacterHologram({
  region,
  position,
  maps,
  hovered,
  selected,
  dimmed,
  timeRef,
  onHover,
  onActivate,
}: HologramProps) {
  const group = useRef<THREE.Group>(null);
  const turn = useRef<THREE.Group>(null);
  const active = hovered || selected;

  const size = HOLOGRAM.size;
  const lift = 0.12;
  const materials = useMemo(
    () => [bustMaterial(maps.man, maps.manDepth, 1), bustMaterial(maps.woman, maps.womanDepth, 7)],
    [maps],
  );
  const bustGeometry = useMemo(() => new THREE.PlaneGeometry(size, size, 64, 64), [size]);

  const beam = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: { uColor: { value: blue.clone() }, uTime: { value: 0 }, uStrength: { value: 1 } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uTime, uStrength;
          varying vec2 vUv;
          void main() {
            float up = clamp(1.0 - vUv.y, 0.0, 1.0);
            float bands = 0.9 + 0.1 * sin(vUv.y * 18.0 - uTime * 3.0);
            float a = pow(up, 2.2) * 0.22 * bands * uStrength;
            gl_FragColor = vec4(uColor * 1.6, a);
          }
        `,
      }),
    [],
  );
  const beamGeometry = useMemo(
    () => new THREE.CylinderGeometry(size * 0.9, size * 0.3, HOLOGRAM.beamHeight, 40, 1, true),
    [size],
  );

  useEffect(
    () => () => {
      materials.forEach((m) => m.dispose());
      bustGeometry.dispose();
      beam.dispose();
      beamGeometry.dispose();
    },
    [materials, bustGeometry, beam, beamGeometry],
  );

  useFrame((state, dt) => {
    const t = timeRef.current;
    // Turn to face the camera, leaning back by part of its pitch so the busts
    // still read from the high map view but never lie flat.
    if (turn.current && group.current) {
      const p = group.current.getWorldPosition(tmp);
      const c = state.camera.position;
      const dx = c.x - p.x, dz = c.z - p.z;
      const pitch = Math.atan2(c.y - p.y, Math.hypot(dx, dz));
      turn.current.rotation.set(-pitch * HOLOGRAM.tilt, Math.atan2(dx, dz), 0, "YXZ");
    }
    if (group.current) {
      const goal = hovered ? 1.15 : selected ? 1.1 : 1;
      group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, goal, 8, dt));
    }
    for (const m of materials) {
      m.uniforms.uTime.value = t;
      m.uniforms.uGlow.value = THREE.MathUtils.damp(m.uniforms.uGlow.value, active ? 1.8 : 1, 8, dt);
      m.uniforms.uDim.value = THREE.MathUtils.damp(m.uniforms.uDim.value, dimmed ? 0.25 : 1, 8, dt);
    }
    beam.uniforms.uTime.value = t;
    beam.uniforms.uStrength.value = THREE.MathUtils.damp(beam.uniforms.uStrength.value, dimmed ? 0.3 : active ? 1.5 : 1, 8, dt);
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.pointerType !== "touch") onHover(region.id);
  };
  const out = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== "touch") onHover(null);
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onActivate(region.id, e);
  };

  const half = size / 2 + HOLOGRAM.gap / 2;

  return (
    <group ref={group} position={position}>
      <mesh geometry={beamGeometry} material={beam} position-y={HOLOGRAM.beamHeight / 2} renderOrder={3} raycast={() => null} />
      {/* Emitter ring on the ground */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.02} renderOrder={3} raycast={() => null}>
        <ringGeometry args={[size * 0.28, size * 0.36, 48]} />
        <meshBasicMaterial color={blue.clone().multiplyScalar(2)} transparent opacity={dimmed ? 0.2 : 0.7} toneMapped={false} depthWrite={false} />
      </mesh>

      <group ref={turn} position-y={lift + size / 2}>
        <mesh geometry={bustGeometry} material={materials[0]} position-x={-half} renderOrder={4} raycast={() => null} />
        <mesh geometry={bustGeometry} material={materials[1]} position-x={half} renderOrder={4} raycast={() => null} />
        {/* Hit area for both busts. */}
        <mesh onPointerOver={over} onPointerOut={out} onClick={click}>
          <planeGeometry args={[size * 2 + HOLOGRAM.gap, size]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>

        {active && region.origin && (
          <Html center position={[0, -size / 2 - 0.12, 0]} pointerEvents="none" zIndexRange={[20, 0]}>
            <div className="pointer-events-none whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.3em] text-[#c7cdff] [text-shadow:0_0_12px_rgba(91,108,255,0.9)]">
              {region.origin.type} · M / W
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
