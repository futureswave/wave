import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ORIGINS, ORIGIN_CONNECTIONS } from "@/lib/content/origins";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata = {
  title: "Origins",
  description:
    "The four Origins of the VANTH: Human of Veyra, Frostbite of Nivara, Cyberborn of Novaris and Aegis of The Void. Where each bloodline comes from.",
};

const SECTION =
  "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-white/5";
const CARD = "rounded-sm border border-white/8 bg-white/[0.02] p-6";

export default function OriginsPage() {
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
        <header className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
          <p className="text-xs font-mono tracking-[0.3em] uppercase text-white/60 mb-3">
            Before the Vanthverse
          </p>
          <h1 className="text-4xl sm:text-6xl font-bold text-white uppercase tracking-display mb-5">
            Origins
          </h1>
          <p className="text-white/70 max-w-2xl text-lg leading-relaxed">
            Four Types. Four realms. Every bloodline began somewhere.
          </p>
        </header>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ORIGINS.map((origin) => (
              <li key={origin.slug}>
                <Link
                  href={`/origins/${origin.slug}`}
                  className={`group flex h-full flex-col ${CARD} transition-colors hover:border-white/20`}
                >
                  <div className="relative -mx-6 -mt-6 mb-6 aspect-[3/1] overflow-hidden rounded-t-sm border-b border-white/8 bg-[#111111]">
                    <Image
                      src={origin.image}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, 480px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
                    />
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 mb-2">
                    {origin.type} · {origin.realm}
                  </p>
                  <h2 className="text-xl font-bold uppercase tracking-display text-white mb-3">
                    {origin.title}
                  </h2>
                  <p className="text-white/70 text-sm leading-relaxed mb-6">
                    {origin.summary}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-white/65 group-hover:text-white transition-colors">
                    Read the Origin <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={SECTION}>
          <SectionHeading
            title="Connections"
            lead="Four stories. One past, told four ways."
            align="left"
          />
          <ul className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {ORIGIN_CONNECTIONS.map((line) => (
              <li key={line} className={CARD}>
                <p className="text-white/70 text-sm leading-relaxed">{line}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
