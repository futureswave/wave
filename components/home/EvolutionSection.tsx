import { EVOLUTION } from "@/lib/content/evolution";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * PRD 7.07 — what is being built now, next and later.
 */
export function EvolutionSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 border-t border-white/5">
      <SectionHeading
        eyebrow="The Vanth Evolution"
        title="Now · Next · Future"
        lead="Not a roadmap of promises. A record of what is being built, what follows, and where it leads."
        align="left"
      />

      <ol className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {EVOLUTION.map((phase, i) => (
          <li
            key={phase.marker}
            className={`rounded-sm border p-6 ${
              i === 0 ? "border-white/30 bg-white/[0.05]" : "border-white/10 bg-[#0d0d0d]/80"
            }`}
          >
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-white/70 mb-3">
              <span
                aria-hidden
                className={`h-2 w-2 rounded-full ${i === 0 ? "bg-signal" : "border border-white/40"}`}
              />
              {phase.marker}
            </p>
            <h3 className="text-xl font-bold uppercase tracking-display text-white mb-4">
              {phase.title}
            </h3>
            <ul className="space-y-1.5">
              {phase.items.map((item) => (
                <li key={item} className="text-white/65 text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

    </section>
  );
}
