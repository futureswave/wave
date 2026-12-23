import Image from "next/image";
import type { ReactNode } from "react";

/**
 * The opening band of an inner page: one piece of art at full strength, then
 * the page continues on the plain ground. Each page gets its own art, so pages
 * are told apart at a glance and body copy never sits on top of a drawing.
 *
 * - scene:  a landscape that fills the band
 * - cutout: a character on transparency, standing at the right edge
 */
export function PageHero({
  eyebrow,
  title,
  lead,
  art,
  kind = "scene",
  focus = "center",
  width = "max-w-7xl",
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  art: string;
  kind?: "scene" | "cutout";
  /** CSS object-position for a scene. */
  focus?: string;
  /** Match the max width of the content below. */
  width?: "max-w-7xl" | "max-w-5xl" | "max-w-3xl";
  children?: ReactNode;
}) {
  return (
    <header className="relative isolate overflow-hidden border-b border-white/10">
      {kind === "scene" ? (
        <div className="absolute inset-0 -z-10" aria-hidden>
          <Image src={art} alt="" fill priority sizes="100vw" className="object-cover" style={{ objectPosition: focus }} />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/95 via-[#0a0a0a]/60 to-[#0a0a0a]/10" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
        </div>
      ) : (
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_40%,rgba(124,58,237,0.38),transparent_60%)]" aria-hidden>
          <div className="absolute -right-24 top-0 aspect-square h-full opacity-40 sm:right-0 sm:h-[118%] sm:opacity-100 lg:right-[6%]">
            <Image src={art} alt="" fill priority sizes="(max-width: 640px) 90vw, 560px" className="object-contain" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
        </div>
      )}

      <div className={`mx-auto flex min-h-[21rem] sm:min-h-[27rem] ${width} flex-col justify-end px-4 pb-10 pt-20 sm:px-6 sm:pb-14 lg:px-8`}>
        {eyebrow && (
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-white/75">{eyebrow}</p>
        )}
        <h1 className="tracking-display max-w-3xl text-6xl uppercase leading-[0.88] text-white sm:text-8xl">{title}</h1>
        {lead && <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 text-pretty sm:text-lg">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
