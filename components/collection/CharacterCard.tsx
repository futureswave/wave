"use client";

import Image from "next/image";
import Link from "next/link";
import type { VanthCharacter } from "@/lib/content/collection";
import { FACTION_ACCENT } from "@/lib/content/universe";

/**
 * The one character tile used by both the homepage preview grid and the
 * /collection grid. Hover reveals the identity panel described in PRD 7.02.
 */
export function CharacterCard({
  character,
  priority = false,
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw",
}: {
  character: VanthCharacter;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <Link
      href={`/collection/${character.id}`}
      className="group relative block aspect-[3/4] overflow-hidden rounded-sm bg-[#111111] border border-white/10 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-white/30"
      aria-label={`View VANTH ${character.num}`}
    >
      <Image
        src={character.image}
        alt={`VANTH ${character.num}`}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />

      {/* Resting state: identifier only. */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-4 transition-opacity duration-300 group-hover:opacity-0">
        <p className="font-mono text-sm text-white tracking-widest [text-shadow:0_1px_8px_rgba(0,0,0,0.8)]">
          VANTH {character.num}
        </p>
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-white/70 mt-1">
          <span
            aria-hidden
            className="inline-block h-1.5 w-3 rounded-full"
            style={{ background: FACTION_ACCENT[character.faction] }}
          />
          {character.faction} · {character.type}
        </p>
      </div>

      {/* Hover / focus state: the data reveal. */}
      <div className="absolute inset-0 flex flex-col justify-end gap-4 bg-black/80 p-4 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        <p className="font-mono text-sm text-white tracking-widest">
          VANTH {character.num}
        </p>
        <dl className="space-y-2">
          {(
            [
              ["Type", character.type],
              ["Faction", character.faction],
              ["Memory", character.rarity],
            ] as const
          ).map(([label, value]) => (
            <div key={label}>
              <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/60">
                {label}
              </dt>
              <dd className="font-mono text-xs text-white/85">{value}</dd>
            </div>
          ))}
        </dl>
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/80 border-t border-white/15 pt-3">
          View Profile →
        </span>
      </div>
    </Link>
  );
}
