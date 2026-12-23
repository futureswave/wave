import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { ORIGINS, ORIGIN_CONNECTIONS } from "@/lib/content/origins";
import { MECHANICS, RARITY_TIERS } from "@/lib/content/universe";
import {
  COLLECTIVE_BENEFITS,
  COLLECTIVE_LEAD,
  COLLECTIVE_LORE,
  COLLECTIVE_RANKS,
} from "@/lib/content/collective";
import { SOCIAL_LINKS } from "@/lib/config/links";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button, ButtonArrow } from "@/components/ui/Button";
import { OpenFromHash } from "@/components/universe/OpenFromHash";

export const metadata = pageMetadata({
  title: "Universe",
  description:
    "The VANTHVERSE in one place: the four Origins and their realms, the Collective, and the mechanics that move the collection.",
  path: "/universe",
});

const NAV = [
  { href: "#origins", label: "Origins" },
  { href: "#collective", label: "The Collective" },
  { href: "#mechanics", label: "The Mechanics" },
  { href: "/world", label: "World map →" },
];

const SECTION =
  "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-white/5 scroll-mt-8";
const CARD = "rounded-sm border border-white/8 bg-white/[0.02] p-6";

export default function UniversePage() {
  return (
    <div className="relative">
      <div
        className="pointer-events-none fixed top-0 right-0 bottom-0 left-0 md:left-14 z-0"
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

      <OpenFromHash ids={ORIGINS.map((o) => o.slug)} />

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

        {/* 01 Origins */}
        <section id="origins" className={SECTION}>
          <SectionHeading
            eyebrow="01"
            title="Origins"
            lead="Four Types. Four realms. Before the Vanthverse, every bloodline began somewhere."
            align="left"
          />
          <ul className="space-y-3">
            {ORIGINS.map((origin) => (
              <li key={origin.slug} id={origin.slug} className="scroll-mt-24">
                <article className="overflow-hidden rounded-sm border border-white/8 bg-white/[0.02]">
                  <div className="relative aspect-[3/1] w-full border-b border-white/8 bg-[#111111]">
                    <Image
                      src={origin.image}
                      alt={`${origin.type} of ${origin.realm}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 1024px"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-6 sm:p-8">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 mb-2">
                      {origin.type} · {origin.realm}
                    </p>
                    <h3 className="text-2xl font-bold uppercase tracking-display text-white mb-3">
                      {origin.title}
                    </h3>
                    <p className="text-white/70 leading-relaxed max-w-3xl">{origin.summary}</p>

                    <details className="group mt-6 border-t border-white/8 pt-5">
                      <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-white/70 transition-colors hover:text-white">
                        <span className="group-open:hidden">Read the Origin</span>
                        <span className="hidden group-open:inline">Close the Origin</span>
                        <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" aria-hidden />
                      </summary>

                      <div className="mt-6 max-w-3xl">
                        <h4 className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/60 mb-3">
                          The realm of {origin.realm}
                        </h4>
                        <p className="text-white/75 text-lg leading-relaxed mb-8">{origin.realmDescription}</p>

                        <div className="space-y-5">
                          {origin.story.map((paragraph) => (
                            <p key={paragraph.slice(0, 48)} className="text-white/70 leading-relaxed">
                              {paragraph}
                            </p>
                          ))}
                        </div>

                        {origin.quote && (
                          <blockquote className="my-10 border-l-2 border-[#7c3aed] pl-6">
                            <p className="text-2xl sm:text-3xl font-bold text-white leading-snug text-balance">
                              &ldquo;{origin.quote}&rdquo;
                            </p>
                            <footer className="mt-3 font-mono text-[10px] uppercase tracking-[0.3em] text-white/60">
                              {origin.type}
                            </footer>
                          </blockquote>
                        )}

                        <aside className={`${CARD} ${origin.quote ? "" : "mt-10"}`}>
                          <h4 className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/60 mb-3">
                            What comes next
                          </h4>
                          <p className="text-white/80 leading-relaxed">{origin.teaser}</p>
                        </aside>
                      </div>
                    </details>
                  </div>
                </article>
              </li>
            ))}
          </ul>

          <h3 className="font-mono text-xs uppercase tracking-[0.3em] text-white/60 mt-16 mb-4">
            Connections
          </h3>
          <ul className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {ORIGIN_CONNECTIONS.map((line) => (
              <li key={line} className={CARD}>
                <p className="text-white/70 text-sm leading-relaxed">{line}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* 02 The Collective */}
        <section id="collective" className={SECTION}>
          <SectionHeading eyebrow="02" title="The Collective" lead={COLLECTIVE_LEAD} align="left" />
          <p className="text-white/65 max-w-2xl leading-relaxed -mt-8 mb-12">{COLLECTIVE_LORE}</p>

          <h3 className="font-mono text-xs uppercase tracking-[0.3em] text-white/60 mb-4">
            What members get
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-16">
            {COLLECTIVE_BENEFITS.map((benefit) => (
              <li key={benefit.title} className={CARD}>
                <h4 className="font-mono text-sm uppercase tracking-widest text-white mb-2">
                  {benefit.title}
                </h4>
                <p className="text-white/60 text-sm leading-relaxed">{benefit.description}</p>
              </li>
            ))}
          </ul>

          <h3 className="font-mono text-xs uppercase tracking-[0.3em] text-white/60 mb-4">
            Ranks
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-12">
            {COLLECTIVE_RANKS.map((rank) => (
              <li key={rank.title} className={CARD}>
                <h4 className="font-mono text-sm uppercase tracking-widest text-white mb-2">{rank.title}</h4>
                <p className="text-white/60 text-sm leading-relaxed">{rank.description}</p>
              </li>
            ))}
          </ul>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button href={SOCIAL_LINKS.discord.url} external size="lg">
              Enter the Discord <ButtonArrow />
            </Button>
            <Button href="/whitelist" variant="secondary" size="lg">
              Request Access
            </Button>
          </div>
        </section>

        {/* 03 The Mechanics */}
        <section id="mechanics" className={SECTION}>
          <SectionHeading
            eyebrow="03"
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
