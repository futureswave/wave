import Image from "next/image";
import Link from "next/link";
import { CHAPTERS } from "@/lib/content/lore";
import { ORIGINS } from "@/lib/content/origins";
import {
  COLLECTIVE,
  FACTIONS,
  FACTION_ACCENT,
  MECHANICS,
  ORIGIN,
  RARITY_TIERS,
} from "@/lib/content/universe";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button, ButtonArrow } from "@/components/ui/Button";

export const metadata = {
  title: "Universe",
  description:
    "The VANTHVERSE: the Severance, the four factions, the Collective, and the chapters that tell how the VANTH woke.",
};

const NAV = [
  { href: "#origin", label: "The Origin" },
  { href: "#origins", label: "Origins" },
  { href: "#factions", label: "The Factions" },
  { href: "#collective", label: "The Collective" },
  { href: "#mechanics", label: "The Mechanics" },
  { href: "#chapters", label: "Chapters" },
];

const SECTION =
  "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-white/5 scroll-mt-8";
const CARD = "rounded-sm border border-white/8 bg-white/[0.02] p-6";

export default function UniversePage() {
  return (
    <div className="relative">
      <div
        className="pointer-events-none fixed top-0 right-0 bottom-0 left-14 z-0"
        aria-hidden
      >
        <Image
          src="/images/optimized/background.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#0a0a0a]/90" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
          <p className="text-xs font-mono tracking-[0.3em] uppercase text-white/60 mb-3">
            Enter the Universe
          </p>
          <h1 className="text-4xl sm:text-6xl font-bold text-white uppercase tracking-display mb-5">
            The Vanthverse
          </h1>
          <p className="text-white/70 max-w-2xl text-lg leading-relaxed mb-8">
            Remember who you were.
          </p>
          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="font-mono text-xs uppercase tracking-[0.2em] text-white/60 hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </header>

        {/* The Origin */}
        <section id="origin" className={SECTION}>
          <SectionHeading
            eyebrow="01"
            title={ORIGIN.title}
            lead={ORIGIN.lead}
            align="left"
          />
          <div className="max-w-2xl space-y-5">
            {ORIGIN.body.map((paragraph) => (
              <p key={paragraph} className="text-white/60 leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        {/* Origins */}
        <section id="origins" className={SECTION}>
          <SectionHeading
            eyebrow="02"
            title="Origins"
            lead="Before the Vanthverse, every bloodline began in a realm of its own."
            align="left"
            action={
              <Button href="/origins" variant="secondary">
                Read the Origins <ButtonArrow />
              </Button>
            }
          />
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ORIGINS.map((origin) => (
              <li key={origin.slug}>
                <Link
                  href={`/origins/${origin.slug}`}
                  className={`block h-full ${CARD} transition-colors hover:border-white/20`}
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 mb-2">
                    {origin.realm}
                  </p>
                  <h3 className="text-xl font-bold uppercase tracking-display text-white mb-2">
                    {origin.type}
                  </h3>
                  <p className="text-white/70 text-sm leading-relaxed">{origin.title}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* The Factions */}
        <section id="factions" className={SECTION}>
          <SectionHeading
            eyebrow="03"
            title="The Factions"
            lead="The body decides the faction. The faction decides what to fight for."
            align="left"
          />
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {FACTIONS.map((faction) => (
              <li key={faction.slug} className={`relative ${CARD}`}>
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-0.5 rounded-t-sm"
                  style={{ background: FACTION_ACCENT[faction.name] }}
                />
                <h3 className="text-xl font-bold uppercase tracking-display text-white mb-1">
                  {faction.name}
                </h3>
                <p className="font-mono text-[11px] tracking-[0.15em] text-white/65 mb-1">
                  {faction.creed}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 mb-4">
                  {faction.type} · {faction.color}
                </p>
                <p className="text-white/70 text-sm leading-relaxed">
                  {faction.description}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* The Collective */}
        <section id="collective" className={SECTION}>
          <SectionHeading
            eyebrow="04"
            title={COLLECTIVE.title}
            lead={COLLECTIVE.lead}
            align="left"
          />
          <div className="max-w-2xl space-y-5">
            {COLLECTIVE.body.map((paragraph) => (
              <p key={paragraph} className="text-white/60 leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        {/* The Mechanics */}
        <section id="mechanics" className={SECTION}>
          <SectionHeading
            eyebrow="05"
            title="The Mechanics"
            lead="Every system has a name inside the story."
            align="left"
          />
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-16">
            {MECHANICS.map((m) => (
              <li key={m.name} className={CARD}>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 mb-2">
                  {m.mechanic}
                </p>
                <h3 className="text-xl font-bold uppercase tracking-display text-white mb-3">
                  {m.name}
                </h3>
                <p className="text-white/70 text-sm leading-relaxed">{m.meaning}</p>
              </li>
            ))}
          </ul>

          <h3 className="font-mono text-xs uppercase tracking-[0.3em] text-white/60 mb-4">
            Memory tiers
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {RARITY_TIERS.map((t) => (
              <li key={t.tier} className={CARD}>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 mb-2">
                  {t.range}
                </p>
                <h4 className="text-lg font-bold uppercase tracking-display text-white mb-2">
                  {t.tier}
                </h4>
                <p className="text-white/70 text-sm leading-relaxed">{t.meaning}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Chapters — previously the standalone /story page. */}
        <section id="chapters" className={SECTION}>
          <SectionHeading
            eyebrow="06"
            title="Chapters"
            lead="We lost. We will remember."
            align="left"
          />
          <div className="space-y-16">
            {CHAPTERS.map((chapter) => (
              <article
                key={chapter.id}
                className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
              >
                <div
                  className={`relative aspect-[4/5] rounded-sm overflow-hidden border border-white/10 ${
                    chapter.reverse ? "md:order-2" : ""
                  }`}
                >
                  <Image
                    src={chapter.image}
                    alt={chapter.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/60 mb-2">
                    {chapter.number}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold uppercase tracking-display text-white mb-5">
                    {chapter.title}
                  </h3>
                  <div className="space-y-4">
                    {chapter.content.split("\n\n").map((paragraph) => (
                      <p
                        key={paragraph.slice(0, 40)}
                        className="text-white/60 leading-relaxed"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-20">
            <p className="text-white/70 mb-6 max-w-xl leading-relaxed">
              Every Vanth woke somewhere. Every one is still remembering. The register is open.
            </p>
            <Button href="/collection" size="lg">
              Enter the Collection <ButtonArrow />
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
