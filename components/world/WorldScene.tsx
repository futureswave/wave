"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { PerformanceMonitor, useProgress, useTexture } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import type { Region } from "@/lib/content/regions";
import { ATMOSPHERE, CAMERA, DISPLACEMENT_SCALE, HOLOGRAM, MAP_SIZE, MARKER_HOVER_HEIGHT, SHADOWS, TEXTURES, uvToWorld } from "./config";
import { Terrain } from "./Terrain";
import { Ocean } from "./Ocean";
import { RegionMarker } from "./RegionMarker";
import { CameraRig, type CameraGoal } from "./CameraRig";
import { Clouds } from "./Clouds";
import { RegionFx } from "./RegionFx";
import { CharacterHologram } from "./CharacterHologram";
import { createSampler } from "./sampler";
import type { Quality } from "./useQuality";

const BACKGROUND = "#0a0a0a";

/** "/images/character/m-Frostbite.webp" -> "/map/characters/m-Frostbite-depth.webp" */
const depthFor = (src: string) => `/map/characters/${src.split("/").pop()!.replace(/\.\w+$/, "")}-depth.webp`;

export type WorldSceneProps = {
  regions: Region[];
  selectedId: string | null;
  hoveredId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  onProgress: (percent: number) => void;
  onReady: () => void;
  onContextLost: () => void;
  quality: Quality;
  reducedMotion: boolean;
};

/** The whole 3D map. Loaded with next/dynamic (ssr: false) by WorldExperience. */
export default function WorldScene(props: WorldSceneProps) {
  const { quality, onProgress, onContextLost } = props;
  const [dpr, setDpr] = useState<[number, number]>(quality.dpr);
  const [bloom, setBloom] = useState(quality.bloom);
  const { progress } = useProgress();

  useEffect(() => onProgress(progress), [progress, onProgress]);

  return (
    <Canvas
      flat
      shadows={!quality.low}
      dpr={dpr}
      camera={{ fov: CAMERA.fov, near: 0.1, far: 200, position: [...CAMERA.introFrom] }}
      gl={{ antialias: !quality.bloom, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onContextLost();
        });
      }}
      // Tap on empty sea: nothing to do, but stops the browser's 300ms delay.
      style={{ touchAction: "none" }}
    >
      <color attach="background" args={[BACKGROUND]} />
      <fogExp2 attach="fog" args={[ATMOSPHERE.fogColor, ATMOSPHERE.fogDensity]} />
      <PerformanceMonitor
        onDecline={() => {
          setDpr([1, 1]);
          setBloom(false);
        }}
      />
      <ambientLight intensity={0.78} />
      <directionalLight
        position={[-6, 9, -5]}
        intensity={0.95}
        castShadow={!quality.low}
        shadow-mapSize={[SHADOWS.mapSize, SHADOWS.mapSize]}
        shadow-bias={SHADOWS.bias}
        shadow-normalBias={SHADOWS.normalBias}
        shadow-camera-left={-7.5}
        shadow-camera-right={7.5}
        shadow-camera-top={7.5}
        shadow-camera-bottom={-7.5}
        shadow-camera-near={1}
        shadow-camera-far={30}
      />
      <Suspense fallback={null}>
        <World {...props} />
      </Suspense>
      {bloom && (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.9} radius={0.6} />
        </EffectComposer>
      )}
    </Canvas>
  );
}

function World({ regions, selectedId, hoveredId, onHover, onSelect, onReady, quality, reducedMotion }: WorldSceneProps) {
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const textures = useTexture(TEXTURES);
  const icons = useTexture(regions.map((r) => r.icon));

  // Character busts and their depth maps, four per region that has them.
  const withChars = regions.filter((r) => r.origin?.characters);
  const charUrls = withChars.flatMap((r) => {
    const c = r.origin!.characters!;
    return [c.man, c.woman, depthFor(c.man), depthFor(c.woman)];
  });
  const charTex = useTexture(charUrls.length ? charUrls : [TEXTURES.mask]);

  // One clock for every animated shader. It stops for prefers-reduced-motion.
  const timeRef = useRef(0);
  useFrame((_, dt) => {
    if (!reducedMotion) timeRef.current += Math.min(dt, 0.1);
  });

  useMemo(() => {
    textures.color.colorSpace = THREE.SRGBColorSpace;
    textures.color.anisotropy = gl.capabilities.getMaxAnisotropy();
    textures.mask.magFilter = THREE.NearestFilter;
    textures.mask.minFilter = THREE.NearestFilter;
    textures.mask.generateMipmaps = false;
    for (const icon of icons) {
      icon.colorSpace = THREE.SRGBColorSpace;
      icon.anisotropy = 4;
    }
    for (let i = 0; i < charUrls.length; i++) {
      // Colour maps are sRGB; depth maps (every 3rd and 4th) are data.
      if (i % 4 < 2) charTex[i].colorSpace = THREE.SRGBColorSpace;
      charTex[i].needsUpdate = true;
    }
    for (const t of [textures.color, textures.mask, ...icons]) t.needsUpdate = true;
  }, [textures, icons, gl, charTex, charUrls.length]);

  const heightAt = useMemo(() => createSampler(textures.height), [textures.height]);
  const maskAt = useMemo(() => createSampler(textures.mask), [textures.mask]);

  useEffect(() => onReady(), [onReady]);

  const groundOf = (r: Region) => heightAt(r.position.x, r.position.y) * DISPLACEMENT_SCALE;

  /**
   * The raycast hits the flat, undisplaced plane. Walk along the ray to where
   * it meets the displaced surface, so hover/click land where the eye sees.
   */
  const surfaceUv = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    const ray = e.ray;
    let y = 0;
    let u = 0.5;
    let v = 0.5;
    for (let i = 0; i < 4; i++) {
      const t = (y - ray.origin.y) / ray.direction.y;
      const px = ray.origin.x + ray.direction.x * t;
      const pz = ray.origin.z + ray.direction.z * t;
      u = px / MAP_SIZE + 0.5;
      v = pz / MAP_SIZE + 0.5;
      y = heightAt(u, v) * DISPLACEMENT_SCALE;
    }
    return { u, v };
  };
  const regionAt = (u: number, v: number) => {
    if (u < 0 || u > 1 || v < 0 || v > 1) return null;
    const id = Math.round((maskAt(u, v) * 255) / 50);
    return id ? (regions.find((r) => r.maskIndex === id) ?? null) : null;
  };

  const isTouch = (e: ThreeEvent<PointerEvent | MouseEvent>) =>
    (e.nativeEvent as PointerEvent).pointerType === "touch";

  /** Mouse: click opens. Touch: the first tap only previews (tooltip). */
  const activate = (id: string, e: ThreeEvent<MouseEvent>) => {
    if (isTouch(e) && hoveredId !== id) {
      onHover(id);
      return;
    }
    onSelect(id);
  };

  const hovered = regions.find((r) => r.id === hoveredId);
  const highlightRegion = hovered ?? regions.find((r) => r.id === selectedId);

  // Narrow / portrait screens need more distance to fit the map.
  const aspect = size.width / Math.max(1, size.height);
  const distanceScale = aspect < 1.3 ? THREE.MathUtils.clamp(1.3 / aspect, 1, 2.7) : 1;
  const narrow = size.width < 768;

  /** World position of a region's hologram base, beside its marker. */
  const hologramAt = (r: Region): [number, number, number] => {
    const [x, z] = uvToWorld(r.position.x, r.position.y);
    const hx = x + HOLOGRAM.offset[0];
    const hz = z + HOLOGRAM.offset[2];
    return [hx, heightAt(hx / MAP_SIZE + 0.5, hz / MAP_SIZE + 0.5) * DISPLACEMENT_SCALE, hz];
  };

  const goal = useMemo<CameraGoal>(() => {
    const selected = regions.find((r) => r.id === selectedId);
    if (selected) {
      const [mx, mz] = uvToWorld(selected.position.x, selected.position.y);
      // Frame the marker and its hologram together.
      const hasHolo = !!selected.origin?.characters;
      const x = mx + (hasHolo ? HOLOGRAM.offset[0] / 2 : 0);
      const z = mz + (hasHolo ? HOLOGRAM.offset[2] / 2 : 0);
      const y = heightAt(selected.position.x, selected.position.y) * DISPLACEMENT_SCALE + MARKER_HOVER_HEIGHT * 0.5;
      // On phones the panel is a bottom sheet: aim below the region so it sits high on screen.
      const target = new THREE.Vector3(x, y, z + (narrow ? 1.1 : 0));
      const offset = new THREE.Vector3(...CAMERA.focusOffset).multiplyScalar(narrow ? 1.25 : 1);
      return { target, position: target.clone().add(offset) };
    }
    const target = new THREE.Vector3(...CAMERA.overview.target);
    const position = new THREE.Vector3(...CAMERA.overview.position).sub(target).multiplyScalar(distanceScale).add(target);
    return { target, position };
  }, [regions, selectedId, heightAt, distanceScale, narrow]);

  return (
    <>
      <CameraRig goal={goal} started reducedMotion={reducedMotion} distanceScale={distanceScale} />
      <Terrain
        colorMap={textures.color}
        heightMap={textures.height}
        normalMap={textures.normal}
        maskMap={textures.mask}
        segments={quality.segments}
        shadows={!quality.low}
        timeRef={timeRef}
        highlight={highlightRegion?.maskIndex ?? 0}
        highlightColor={highlightRegion?.color ?? "#ffffff"}
        highlightStrength={hovered ? 1 : 0.45}
        onHoverUv={(uv, e) => {
          if (isTouch(e)) return;
          if (!uv) {
            onHover(null);
            return;
          }
          const { u, v } = surfaceUv(e);
          onHover(regionAt(u, v)?.id ?? null);
        }}
        onClickUv={(_, e) => {
          const { u, v } = surfaceUv(e);
          const r = regionAt(u, v);
          if (r) activate(r.id, e);
          else if (isTouch(e)) onHover(null);
        }}
      />
      <Ocean background={BACKGROUND} heightMap={textures.height} />
      <Clouds timeRef={timeRef} />
      <RegionFx regions={regions} maskAt={maskAt} heightAt={heightAt} timeRef={timeRef} low={quality.low} />
      {withChars.map((region, i) => (
        <CharacterHologram
          key={`holo-${region.id}`}
          region={region}
          position={hologramAt(region)}
          maps={{ man: charTex[i * 4], woman: charTex[i * 4 + 1], manDepth: charTex[i * 4 + 2], womanDepth: charTex[i * 4 + 3] }}
          hovered={hoveredId === region.id}
          selected={selectedId === region.id}
          dimmed={selectedId !== null && selectedId !== region.id}
          timeRef={timeRef}
          onHover={onHover}
          onActivate={activate}
        />
      ))}
      {regions.map((region, i) => (
        <RegionMarker
          key={region.id}
          region={region}
          icon={icons[i]}
          ground={groundOf(region)}
          hovered={hoveredId === region.id}
          selected={selectedId === region.id}
          dimmed={selectedId !== null && selectedId !== region.id}
          onHover={(id) => onHover(id)}
          onActivate={activate}
        />
      ))}
    </>
  );
}
