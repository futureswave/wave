"use client";

import { Component, useCallback, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { REGIONS } from "@/lib/content/regions";
import { RegionPanel } from "./RegionPanel";
import { WorldLoader } from "./WorldLoader";
import { WorldMap2D } from "./WorldMap2D";
import { detectQuality, type Quality } from "./useQuality";

const WorldScene = dynamic(() => import("./WorldScene"), { ssr: false, loading: () => null });

type Mode = "checking" | "3d" | "2d";

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Any render error inside the 3D scene drops to the 2D map. */
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[world] 3D map failed, using the 2D map instead.", error);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function WorldExperience() {
  const [mode, setMode] = useState<Mode>("checking");
  const [quality, setQuality] = useState<Quality | null>(null);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const reducedMotion = !!useReducedMotion();
  // `?region=<id>` (homepage links) opens that region once the map is up.
  const [pendingRegion, setPendingRegion] = useState<string | null>(null);

  useEffect(() => {
    // `?2d=1` forces the flat map (handy for testing the fallback).
    const params = new URLSearchParams(window.location.search);
    const force2d = params.has("2d");
    const wanted = params.get("region");
    if (wanted && REGIONS.some((r) => r.id === wanted)) setPendingRegion(wanted);
    setQuality(detectQuality());
    setMode(!force2d && hasWebGL() ? "3d" : "2d");
  }, []);

  // Pointer cursor while something clickable is under the mouse.
  useEffect(() => {
    document.body.style.cursor = hoveredId && !selectedId ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hoveredId, selectedId]);

  // The page should not scroll under an open panel.
  useEffect(() => {
    if (!selectedId) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [selectedId]);

  const select = useCallback((id: string) => {
    setSelectedId(id);
    setHoveredId(null);
  }, []);
  const close = useCallback(() => setSelectedId(null), []);
  const onReady = useCallback(() => setReady(true), []);
  const to2d = useCallback(() => setMode("2d"), []);

  useEffect(() => {
    if (!pendingRegion || !(mode === "2d" || (mode === "3d" && ready))) return;
    // Let the intro flight start first, then fly on to the region.
    const t = window.setTimeout(() => {
      select(pendingRegion);
      setPendingRegion(null);
    }, mode === "3d" && !reducedMotion ? 900 : 0);
    return () => window.clearTimeout(t);
  }, [pendingRegion, mode, ready, reducedMotion, select]);

  const selectedIndex = REGIONS.findIndex((r) => r.id === selectedId);
  const selected = selectedIndex >= 0 ? REGIONS[selectedIndex] : null;
  const showLoader = mode === "checking" || (mode === "3d" && !ready);

  return (
    <section
      className="relative h-[calc(100dvh-3.5rem)] md:h-[100dvh] w-full overflow-hidden bg-[#0a0a0a] select-none"
      aria-label="Interactive map of the World of Vanth"
      data-lenis-prevent
    >
      {mode === "3d" && quality && (
        <SceneBoundary onError={to2d}>
          <div className="absolute inset-0" aria-hidden>
            <WorldScene
              regions={REGIONS}
              selectedId={selectedId}
              hoveredId={hoveredId}
              onHover={setHoveredId}
              onSelect={select}
              onProgress={setProgress}
              onReady={onReady}
              onContextLost={to2d}
              quality={quality}
              reducedMotion={reducedMotion}
            />
          </div>
        </SceneBoundary>
      )}
      {mode === "2d" && <WorldMap2D regions={REGIONS} selectedId={selectedId} onSelect={select} />}

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-[#0a0a0a]/80 to-transparent px-5 pb-10 pt-6 sm:px-8 sm:pt-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/50">Cartography // Vanthverse</p>
        <h1 className="mt-2 text-4xl uppercase leading-none tracking-display text-white sm:text-6xl">The World of Vanth</h1>
      </div>

      <nav
        aria-label="Regions"
        className="absolute bottom-0 left-0 right-0 z-10 flex flex-wrap items-end justify-between gap-3 bg-gradient-to-t from-[#0a0a0a]/85 to-transparent px-5 pb-5 pt-12 sm:px-8 sm:pb-7"
      >
        <ul className="flex flex-wrap gap-1.5">
          {REGIONS.map((r) => (
            <li key={r.id}>
              <button
                onClick={() => select(r.id)}
                onMouseEnter={() => setHoveredId(r.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(r.id)}
                onBlur={() => setHoveredId(null)}
                aria-pressed={selectedId === r.id}
                className="flex min-h-11 items-center gap-2 rounded-sm border border-white/10 bg-[#0a0a0a]/60 px-3 font-mono text-[10px] uppercase tracking-[0.22em] text-white/70 backdrop-blur-sm transition-colors hover:border-[#5B6CFF]/60 hover:text-white focus-visible:border-[#5B6CFF] focus-visible:text-white focus-visible:outline-none aria-pressed:border-[#5B6CFF] aria-pressed:text-white"
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: r.color }} aria-hidden />
                {r.name}
              </button>
            </li>
          ))}
        </ul>
        {mode === "3d" && (
          <p className="pointer-events-none hidden font-mono text-[10px] uppercase tracking-[0.25em] text-white/35 md:block">
            Drag to orbit · Scroll to zoom · Click a sigil
          </p>
        )}
      </nav>

      <WorldLoader progress={progress} visible={showLoader} />

      <RegionPanel region={selected} index={selectedIndex} total={REGIONS.length} onClose={close} />
    </section>
  );
}
