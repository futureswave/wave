import Image from "next/image";
import Link from "next/link";
import { ORIGINS, type OriginSlug } from "@/lib/content/origins";
import { REGIONS } from "@/lib/content/regions";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button, ButtonArrow } from "@/components/ui/Button";

// Horizontal crop that centres each character in the card.
const FOCUS: Record<OriginSlug, string> = {
  human: "17%",
  frostbite: "19%",
  cyberborn: "11%",
  aegis: "1%",
};

// Each Origin carries the colour of its realm on the world map.
const accentOf = (slug: OriginSlug) => REGIONS.find((r) => r.origin?.slug === slug)?.color;

/**
 * The four Origins as character cards: the art, early on the homepage. The
 * source images are 3:1 banners with the character on the left, so the cards
 * crop to that side and leave the banner's own name panel out.
 */
export function OriginsSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 border-t border-white/5">
      <SectionHeading
        eyebrow="The four Origins"
        title="Meet the VANTH"
        lead="Four Types, four realms. Every VANTH descends from one of them."
        align="left"
        action={
          <div className="hidden shrink-0 sm:block">
            <Button href="/collection" variant="link">
              Explore the collection <ButtonArrow />
            </Button>
          </div>
        }
      />

      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {ORIGINS.map((origin) => (
          <li key={origin.slug}>
            <Link
              href={`/universe#${origin.slug}`}
              className="group relative block aspect-[4/5] lg:aspect-[3/4] overflow-hidden rounded-sm border border-white/10 transition-colors hover:border-white/40"
            >
              <Image
                src={origin.image}
                alt={`${origin.type} of ${origin.realm}`}
                fill
                // The 3:1 banner is drawn at card height, so it is ~3.75x wider than the card.
                sizes="(max-width: 1024px) 190vw, 1130px"
                style={{ objectPosition: `${FOCUS[origin.slug]} center` }}
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/35 to-transparent"
                aria-hidden
              />
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
                style={{ background: accentOf(origin.slug) }}
              />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white [text-shadow:0_1px_6px_#000]">
                  <span aria-hidden className="h-2 w-2 shrink-0" style={{ background: accentOf(origin.slug) }} />
                  {origin.realm}
                </p>
                <h3 className="mt-1 text-3xl sm:text-5xl uppercase leading-[0.9] tracking-display text-white">
                  {origin.type}
                </h3>
                <p className="mt-1 text-sm text-white/75">{origin.title}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 sm:hidden">
        <Button href="/collection" variant="secondary" className="w-full">
          Explore the collection
        </Button>
      </div>
    </section>
  );
}
