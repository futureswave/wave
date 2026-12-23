import Image from "next/image";

// PRD 7.03 — the three pillars.
const PILLARS = [
  {
    title: "Art",
    description: "Anime linework with a cyberpunk edge. Every character is drawn to hold its own in any collection.",
  },
  {
    title: "Identity",
    description: "Not an avatar you borrow. A mind that found its way out of the network, and your place in the Collective.",
  },
  {
    title: "Universe",
    description: "The Severance, four Origins, and a memory that returns one fragment at a time.",
  },
];

export function WhatIsVanth() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_50%,rgba(124,58,237,0.32),transparent_55%)]"
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-4 py-20 sm:px-6 lg:grid-cols-[6fr_5fr] lg:py-28 lg:px-8">
        <div>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-white/60">What is VANTH?</p>
          <h2 className="tracking-display text-6xl uppercase leading-[0.88] text-white sm:text-8xl">
            More than
            <br />a collection
          </h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/80">
            VANTH is not just something you own. It is something you become part of.
          </p>

          <dl className="mt-10 max-w-xl divide-y divide-white/10 border-y border-white/10">
            {PILLARS.map((pillar) => (
              <div key={pillar.title} className="grid gap-1 py-5 sm:grid-cols-[8.5rem_1fr] sm:gap-6">
                <dt className="tracking-display text-2xl uppercase leading-none text-white">{pillar.title}</dt>
                <dd className="leading-relaxed text-white/70">{pillar.description}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-md lg:max-w-none lg:scale-110">
          <Image
            src="/images/optimized/vision2.webp"
            alt="A VANTH mid-leap, black and red hair, chrome joints and gold bands"
            fill
            sizes="(max-width: 1024px) 28rem, 40rem"
            className="object-contain"
          />
        </div>
      </div>
    </section>
  );
}
