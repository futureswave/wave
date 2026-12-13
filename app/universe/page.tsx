import Image from "next/image";
import Link from "next/link";
import { ORIGINS } from "@/lib/content/origins";
import { MECHANICS, RARITY_TIERS } from "@/lib/content/universe";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button, ButtonArrow } from "@/components/ui/Button";

export const metadata = {
  title: "Universe",
  description:
    "The VANTHVERSE: the four Origins and the mechanics that move the collection.",
};

const NAV = [
  { href: "#origins", label: "Origins" },
  { href: "#mechanics", label: "The Mechanics" },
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

        {/* Origins */}
        <section id="origins" className={SECTION}>
          <SectionHeading
            eyebrow="01"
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

        {/* The Mechanics */}
        <section id="mechanics" className={SECTION}>
          <SectionHeading
            eyebrow="02"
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
