"use client";

import Image from "next/image";
import type { Region } from "@/lib/content/regions";

/**
 * Flat fallback for browsers without WebGL (or after a lost context). Same
 * regions, same panel: hotspots are positioned from each region's UV.
 */
export function WorldMap2D({
  regions,
  selectedId,
  onSelect,
}: {
  regions: Region[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden bg-[#0a0a0a] px-4 pb-28 pt-24 sm:pb-24">
      {/* Square that fits both the width and the height left by the HUD, so
          the UV-positioned hotspots line up with the painting. */}
      <div className="relative aspect-square w-[min(100%,calc(100dvh-13rem))]">
        <Image
          src="/map/world-of-vanth.clean.webp"
          alt="Map of the World of Vanth: Nivara in the north-west, Veyra in the north-east, The Void and Novaris sharing the great southern island."
          fill
          priority
          sizes="(max-width: 768px) 100vw, 90vh"
          className="rounded-sm object-cover"
        />
        {regions.map((region) => {
          const active = region.id === selectedId;
          return (
            <button
              key={region.id}
              onClick={() => onSelect(region.id)}
              aria-pressed={active}
              aria-label={`Open ${region.name}`}
              style={{ left: `${region.position.x * 100}%`, top: `${region.position.y * 100}%` }}
              className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center focus:outline-none"
            >
              <span className="relative block h-11 w-11 sm:h-14 sm:w-14">
                <span className="absolute inset-0 rounded-full bg-[#5B6CFF] opacity-40 blur-md transition-opacity group-hover:opacity-80 group-focus-visible:opacity-80" />
                <Image
                  src={region.icon}
                  alt=""
                  width={56}
                  height={56}
                  className={`relative h-full w-full transition-transform duration-200 group-hover:scale-110 group-focus-visible:scale-110 ${active ? "scale-110" : ""}`}
                />
              </span>
              <span className="mt-1.5 whitespace-nowrap rounded-sm bg-[#0a0a0a]/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.25em] text-white/85">
                {region.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
