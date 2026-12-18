import Image from "next/image";
import Link from "next/link";
import { REGIONS } from "@/lib/content/regions";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button, ButtonArrow } from "@/components/ui/Button";

/**
 * Homepage teaser for /world. Deliberately a flat image, not the 3D scene:
 * the homepage stays light, and each sigil deep-links into the 3D map with
 * that region already open (/world?region=<id>).
 */
export function WorldSection() {
  return (
    <section className="relative border-t border-white/5 py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:px-8">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Cartography // Vanthverse"
            title="The World of Vanth"
            lead={`${REGIONS.length} regions, one fractured world. Fly over the snow of Nivara, the rift of Veyra, the craters of The Void and the burnt ridges of Novaris.`}
          />

          <ul className="-mt-6 mb-10 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {REGIONS.map((region) => (
              <li key={region.id}>
                <Link
                  href={`/world?region=${region.id}`}
                  className="group flex min-h-14 items-center gap-3 rounded-sm border border-white/10 bg-black/40 px-4 py-3 backdrop-blur-sm transition-colors hover:border-[#5B6CFF]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <Image src={region.icon} alt="" width={28} height={28} className="h-7 w-7 shrink-0" />
                  <span className="min-w-0">
                    <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-white/85 group-hover:text-white">
                      {region.name}
                    </span>
                    <span className="block truncate text-xs text-white/50">{region.tagline}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <Button href="/world">
            Explore the world <ButtonArrow />
          </Button>
        </div>

        <Link
          href="/world"
          aria-label="Open the interactive 3D map of the World of Vanth"
          className="group relative block aspect-square overflow-hidden rounded-sm border border-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <Image
            src="/map/world-of-vanth.clean.webp"
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 640px"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 scanlines opacity-40" aria-hidden />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/70 via-transparent to-transparent" aria-hidden />

          {REGIONS.map((region) => (
            <span
              key={region.id}
              style={{ left: `${region.position.x * 100}%`, top: `${region.position.y * 100}%` }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
              aria-hidden
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-[#5B6CFF]/40 [animation-duration:2.4s]" />
              <Image
                src={region.icon}
                alt=""
                width={40}
                height={40}
                className="relative h-8 w-8 drop-shadow-[0_0_12px_rgba(91,108,255,0.8)] sm:h-10 sm:w-10"
              />
            </span>
          ))}

          <span className="absolute bottom-4 left-4 font-mono text-[10px] uppercase tracking-[0.3em] text-white/70">
            Interactive 3D map →
          </span>
        </Link>
      </div>
    </section>
  );
}
