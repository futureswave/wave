import Image from "next/image";
import Link from "next/link";
import { ORIGINS, type OriginSlug } from "@/lib/content/origins";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button, ButtonArrow } from "@/components/ui/Button";

// Horizontal crop that centres each character in the card.
const FOCUS: Record<OriginSlug, string> = {
  human: "17%",
  frostbite: "19%",
  cyberborn: "11%",
  aegis: "1%",
};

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
          <Button href="/collection" variant="link" className="hidden sm:inline-flex">
            Explore the collection <ButtonArrow />
          </Button>
        }
      />

      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {ORIGINS.map((origin) => (
          <li key={origin.slug}>
            <Link
              href={`/universe#${origin.slug}`}
              className="group relative block aspect-[4/5] overflow-hidden rounded-sm border border-white/10 transition-colors hover:border-white/40"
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
                className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/25 to-transparent"
                aria-hidden
              />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/75">
                  {origin.realm}
                </p>
                <h3 className="mt-1 text-lg sm:text-2xl font-bold uppercase tracking-display text-white">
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
