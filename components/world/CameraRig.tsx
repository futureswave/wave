"use client";

import { useEffect, useRef, type ComponentRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { CAMERA } from "./config";

export type CameraGoal = { position: THREE.Vector3; target: THREE.Vector3 };

type Flight = {
  fromPos: THREE.Vector3;
  fromTarget: THREE.Vector3;
  to: CameraGoal;
  elapsed: number;
  duration: number;
};

type OrbitControlsImpl = ComponentRef<typeof OrbitControls>;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * OrbitControls with limits, plus scripted flights: the intro from above to
 * the hero angle, and flights to / from a selected region. Controls are
 * disabled while a flight runs so the user cannot fight it.
 */
export function CameraRig({
  goal,
  started,
  reducedMotion,
  distanceScale,
}: {
  /** Where the camera should be; a new object triggers a flight. */
  goal: CameraGoal;
  /** Becomes true once the textures are in; starts the intro. */
  started: boolean;
  reducedMotion: boolean;
  /** >1 on narrow screens so the whole map still fits. */
  distanceScale: number;
}) {
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera);
  const flight = useRef<Flight | null>(null);
  const introDone = useRef(false);

  // Park the camera at the intro start before the first frame.
  useEffect(() => {
    camera.position.set(...CAMERA.introFrom);
    camera.lookAt(0, 0, 0);
    if (controls.current) controls.current.enabled = false;
  }, [camera]);

  useEffect(() => {
    if (!started || !controls.current) return;
    const duration = reducedMotion ? 0 : introDone.current ? CAMERA.flyDuration : CAMERA.introDuration;
    introDone.current = true;
    flight.current = {
      fromPos: camera.position.clone(),
      fromTarget: controls.current.target.clone(),
      to: goal,
      elapsed: 0,
      duration,
    };
    controls.current.enabled = false;
  }, [goal, started, reducedMotion, camera]);

  useFrame((_, dt) => {
    const c = controls.current;
    const f = flight.current;
    if (!c || !f) return;
    f.elapsed += dt;
    const t = f.duration === 0 ? 1 : Math.min(1, f.elapsed / f.duration);
    const k = easeInOutCubic(t);
    camera.position.lerpVectors(f.fromPos, f.to.position, k);
    c.target.lerpVectors(f.fromTarget, f.to.target, k);
    c.update();
    if (t >= 1) {
      flight.current = null;
      c.enabled = true;
    }
  });

  // Keep panning inside the map: clamp the target and drag the camera along.
  const onChange = () => {
    const c = controls.current;
    if (!c || flight.current) return;
    const lim = CAMERA.panLimit;
    const before = c.target.clone();
    c.target.x = THREE.MathUtils.clamp(c.target.x, -lim, lim);
    c.target.z = THREE.MathUtils.clamp(c.target.z, -lim, lim);
    c.target.y = THREE.MathUtils.clamp(c.target.y, 0, 1.2);
    const delta = c.target.clone().sub(before);
    if (delta.lengthSq() > 0) camera.position.add(delta);
  };

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={CAMERA.minDistance}
      maxDistance={CAMERA.maxDistance * distanceScale}
      minPolarAngle={CAMERA.minPolarAngle}
      maxPolarAngle={CAMERA.maxPolarAngle}
      screenSpacePanning={false}
      zoomToCursor
      rotateSpeed={0.6}
      onChange={onChange}
    />
  );
}
