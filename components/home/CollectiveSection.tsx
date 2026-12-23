import { PASSPORT_LAYERS, PASSPORT_LEAD } from "@/lib/content/passport";
import { SOCIAL_LINKS } from "@/lib/config/links";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button, ButtonArrow } from "@/components/ui/Button";
import { PassportCard } from "@/components/home/PassportCard";

/**
 * PRD 7.05 + 7.06 — what holding a VANTH gives you, next to the passport
 * itself. Member benefits and ranks are listed on /universe#collective.
 */
export function CollectiveSection() {
  return (
    <section id="passport" className="overflow-hidden border-t border-white/5 scroll-mt-20">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-4 py-20 sm:px-6 lg:grid-cols-[5fr_7fr] lg:py-28 lg:px-8">
        <div className="order-last lg:order-first">
          <PassportCard />
        </div>

        <div>
          <SectionHeading
            eyebrow="Vanth Passport"
            title="Your passport to the Collective"
            lead={PASSPORT_LEAD}
            align="left"
          />
          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {PASSPORT_LAYERS.map((layer) => (
              <li key={layer.num} className="border-t border-white/20 pt-4">
                <h3 className="tracking-display text-2xl uppercase leading-none text-white">{layer.title}</h3>
                <p className="mt-2 leading-relaxed text-white/70">{layer.description}</p>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button href={SOCIAL_LINKS.discord.url} external>
              Enter the Discord <ButtonArrow />
            </Button>
            <Button href="/universe#collective" variant="secondary">
              What members get
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
