import { Palette, Fingerprint, Globe } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";

// PRD 7.03 — the three pillars.
const PILLARS = [
  {
    icon: Palette,
    title: "Art",
    description:
      "Anime brushwork rendered in neon, above and beneath the vertical cities. Every character is drawn to hold its own in any collection — the artwork always outranks the interface.",
  },
  {
    icon: Fingerprint,
    title: "Identity",
    description:
      "Your VANTH is not an avatar you borrow. It is a mind that found its way out of the network, and the record of where you stand in the Collective.",
  },
  {
    icon: Globe,
    title: "Universe",
    description:
      "The Severance, four factions, and a memory that returns one fragment at a time. The collection is the entry point, not the destination — the VANTHVERSE grows with the Collective.",
  },
];

export function WhatIsVanth() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 border-t border-white/5">
      <SectionHeading
        eyebrow="What is VANTH?"
        title="More than a collection"
        lead="VANTH is not just something you own. It is something you become part of."
        align="left"
      />

      <ul className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {PILLARS.map((pillar) => (
          <Card key={pillar.title} as="li">
            <pillar.icon className="w-7 h-7 text-white/80 mb-5" aria-hidden />
            <h3 className="text-xl font-bold text-white uppercase tracking-display mb-3">
              {pillar.title}
            </h3>
            <p className="text-white/65 leading-relaxed">{pillar.description}</p>
          </Card>
        ))}
      </ul>
    </section>
  );
}
