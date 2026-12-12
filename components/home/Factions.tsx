import { FACTIONS, FACTION_ACCENT } from "@/lib/content/universe";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { Button, ButtonArrow } from "@/components/ui/Button";

/** The four factions, as the homepage door into /universe. */
export function Factions() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 border-t border-white/5">
      <SectionHeading
        eyebrow="Enter the Universe"
        title="Four factions. One enemy."
        lead="The network collapsed in the Severance. The minds that escaped built new bodies, and the body decides the faction."
        align="left"
        action={
          <Button href="/universe" variant="link" className="hidden sm:inline-flex">
            Read the lore <ButtonArrow />
          </Button>
        }
      />

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {FACTIONS.map((faction) => (
          <Card
            key={faction.slug}
            as="li"
            href={`/universe#factions`}
            accent={FACTION_ACCENT[faction.name]}
            className="h-full"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/60 mb-3">
              {faction.type}
            </p>
            <h3 className="text-xl font-bold uppercase tracking-display text-white mb-2">
              {faction.name}
            </h3>
            <p className="font-mono text-xs text-white/75 mb-4">{faction.creed}</p>
            <p className="text-white/65 text-sm leading-relaxed">{faction.description}</p>
          </Card>
        ))}
      </ul>

      <div className="mt-8 sm:hidden">
        <Button href="/universe" variant="secondary" className="w-full">
          Read the lore
        </Button>
      </div>
    </section>
  );
}
