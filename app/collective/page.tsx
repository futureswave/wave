import Image from "next/image";
import {
  COLLECTIVE_BENEFITS,
  COLLECTIVE_LEAD,
  COLLECTIVE_LORE,
  COLLECTIVE_RANKS,
} from "@/lib/content/collective";
import { SOCIAL_LINKS } from "@/lib/config/links";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button, ButtonArrow } from "@/components/ui/Button";

export const metadata = {
  title: "The Collective",
  description:
    "The Collective is forming. Early members won't just watch VANTH being built — they'll help shape it.",
};

export default function CollectivePage() {
  return (
    <div className="relative">
      <div
        className="pointer-events-none fixed top-0 right-0 bottom-0 left-14 z-0"
        aria-hidden
      >
        <Image
          src="/images/optimized/background2.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#0a0a0a]/90" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <header className="mb-16">
          <p className="text-xs font-mono tracking-[0.3em] uppercase text-white/60 mb-3">
            The Collective
          </p>
          <h1 className="text-4xl sm:text-6xl font-bold text-white uppercase tracking-display mb-5">
            The Collective
            <br />
            is forming
          </h1>
          <p className="text-white/60 max-w-2xl text-lg leading-relaxed">
            {COLLECTIVE_LEAD}
          </p>
          <p className="text-white/65 max-w-2xl leading-relaxed mt-4">
            {COLLECTIVE_LORE}
          </p>
        </header>

        <section className="border-t border-white/5 pt-16">
          <SectionHeading
            eyebrow="Membership"
            title="What members get"
            lead="The Collective is not an audience. It is the layer the universe is built on top of."
            align="left"
          />

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {COLLECTIVE_BENEFITS.map((benefit) => (
              <li
                key={benefit.title}
                className="rounded-sm border border-white/8 bg-white/[0.02] p-6"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-white/50" aria-hidden>
                    ◉
                  </span>
                  <h3 className="font-mono text-sm uppercase tracking-widest text-white">
                    {benefit.title}
                  </h3>
                </div>
                <p className="text-white/55 text-sm leading-relaxed">
                  {benefit.description}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-white/5 mt-16 pt-16">
          <SectionHeading
            eyebrow="Ranks"
            title="Status inside the Collective"
            lead="Signal never dies. Neither does the record of who kept it."
            align="left"
          />

          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {COLLECTIVE_RANKS.map((rank) => (
              <li
                key={rank.title}
                className="rounded-sm border border-white/8 bg-white/[0.02] p-6"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-white/50" aria-hidden>
                    ◉
                  </span>
                  <h3 className="font-mono text-sm uppercase tracking-widest text-white">
                    {rank.title}
                  </h3>
                </div>
                <p className="text-white/55 text-sm leading-relaxed">
                  {rank.description}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-white/5 mt-16 pt-16 text-center">
          <h2 className="text-3xl sm:text-5xl font-bold text-white uppercase tracking-display mb-8">
            Enter the Discord
          </h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button href={SOCIAL_LINKS.discord.url} external size="lg" className="w-full sm:w-auto">
              Enter the Discord <ButtonArrow />
            </Button>
            <Button href="/whitelist" variant="secondary" size="lg" className="w-full sm:w-auto">
              Request Access
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
