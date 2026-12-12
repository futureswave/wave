"use client";

import { useState } from "react";
import Image from "next/image";
import { EVOLUTION } from "@/lib/content/evolution";
import { VISION_CARDS } from "@/lib/vision-cards";
import { VisionModal } from "@/components/ui/VisionModal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button, ButtonArrow } from "@/components/ui/Button";

/**
 * PRD 7.07 + 7.08 — what is being built now, next and later, and the six
 * pillars of the vision underneath it. Nothing here animates on scroll.
 */
export function EvolutionSection() {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 border-t border-white/5">
      <SectionHeading
        eyebrow="The Vanth Evolution"
        title="Now · Next · Future"
        lead="Not a roadmap of promises. A record of what is being built, what follows, and where it leads."
        align="left"
        action={
          <Button href="/vision" variant="link" className="hidden sm:inline-flex">
            Explore the vision <ButtonArrow />
          </Button>
        }
      />

      <ol className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-12">
        {EVOLUTION.map((phase, i) => (
          <li
            key={phase.marker}
            className={`rounded-sm border p-6 ${
              i === 0 ? "border-white/30 bg-white/[0.05]" : "border-white/10 bg-[#0d0d0d]/80"
            }`}
          >
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-white/70 mb-3">
              <span
                aria-hidden
                className={`h-2 w-2 rounded-full ${i === 0 ? "bg-signal" : "border border-white/40"}`}
              />
              {phase.marker}
            </p>
            <h3 className="text-xl font-bold uppercase tracking-display text-white mb-4">
              {phase.title}
            </h3>
            <ul className="space-y-1.5">
              {phase.items.map((item) => (
                <li key={item} className="text-white/65 text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <h3 className="font-mono text-xs uppercase tracking-[0.3em] text-white/60 mb-4">
        Six pillars, one universe
      </h3>
      <ul className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {VISION_CARDS.map((card, i) => (
          <li key={card.num}>
            <button
              type="button"
              onClick={() => setSelected(i)}
              className="group relative block w-full aspect-[3/4] overflow-hidden rounded-sm border border-white/10 text-left transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-white/30"
              aria-label={`${card.title}: ${card.description}`}
            >
              <Image
                src={card.image}
                fill
                sizes="(max-width: 768px) 33vw, 16vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                alt=""
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="text-white font-mono text-[11px] leading-none mb-1">{card.num}</p>
                <p className="text-white font-bold text-sm tracking-wide">{card.title}</p>
              </div>
            </button>
          </li>
        ))}
      </ul>

      {selected !== null && (
        <VisionModal card={VISION_CARDS[selected]} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
