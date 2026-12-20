import { PASSPORT_LAYERS, PASSPORT_LEAD } from "@/lib/content/passport";
import { COLLECTIVE_BENEFITS, COLLECTIVE_RANKS } from "@/lib/content/collective";
import { SOCIAL_LINKS } from "@/lib/config/links";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button, ButtonArrow } from "@/components/ui/Button";

/**
 * PRD 7.05 + 7.06 — what holding a VANTH gives you (the passport) and who you
 * hold it with (the Collective), side by side in one section.
 */
export function CollectiveSection() {
  return (
    <section
      id="passport"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 border-t border-white/5 scroll-mt-20"
    >
      <SectionHeading
        eyebrow="Vanth Passport"
        title="Your passport to the Collective"
        lead={PASSPORT_LEAD}
        align="left"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
        {/* The four layers of ownership. */}
        <ol className="relative">
          <div
            className="absolute left-[19px] top-4 bottom-4 w-px bg-white/15"
            aria-hidden
          />
          {PASSPORT_LAYERS.map((layer) => (
            <li key={layer.num} className="relative pl-16 pb-10 last:pb-0">
              <span className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#0a0a0a] font-mono text-[11px] text-white/80">
                {layer.num}
              </span>
              <h3 className="text-xl font-bold uppercase tracking-display text-white pt-2">
                {layer.title}
              </h3>
              <p className="text-white/65 leading-relaxed mt-2 max-w-md">
                {layer.description}
              </p>
            </li>
          ))}
        </ol>

        {/* The Collective: what members get, and the ranks inside it. */}
        <div className="flex flex-col">
          <h3 className="font-mono text-xs uppercase tracking-[0.3em] text-white/60 mb-4">
            What members get
          </h3>
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {COLLECTIVE_BENEFITS.map((benefit) => (
              <li key={benefit.title} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6 py-4">
                <span className="font-mono text-sm uppercase tracking-widest text-white sm:w-56 shrink-0">
                  {benefit.title}
                </span>
                <span className="text-white/65 text-sm leading-relaxed">{benefit.description}</span>
              </li>
            ))}
          </ul>

          <h3 className="font-mono text-xs uppercase tracking-[0.3em] text-white/60 mt-10 mb-4">
            Ranks
          </h3>
          <ul className="grid grid-cols-3 gap-3">
            {COLLECTIVE_RANKS.map((rank) => (
              <li key={rank.title} className="rounded-sm border border-white/10 bg-[#0d0d0d]/80 p-4">
                <p className="font-mono text-xs uppercase tracking-widest text-white mb-1">
                  {rank.title}
                </p>
                <p className="text-white/60 text-xs leading-relaxed">{rank.description}</p>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-col sm:flex-row gap-3">
            <Button href={SOCIAL_LINKS.discord.url} external>
              Enter the Discord <ButtonArrow />
            </Button>
            <Button href="/universe#collective" variant="secondary">
              About the Collective
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
