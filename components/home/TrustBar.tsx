import { Zap, Store, Shield, Calendar, Users, Layers } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config/links";
import { ORIGINS } from "@/lib/content/origins";
import { getTraitTotals } from "@/lib/content/traits";

type Fact = { icon: typeof Zap; label: string; value: string };

// Mint facts come from lib/config/links.ts and appear as soon as they are set.
// Until then one line says the mint is unannounced, instead of a row of TBAs.
function getFacts(): Fact[] {
  const { mintVenue, supply, mintDate } = SITE_CONFIG as {
    mintVenue: string | null;
    supply: string | number | null;
    mintDate: string | null;
  };
  const mint: Fact[] = [
    ...(supply ? [{ icon: Shield, label: "Supply", value: String(supply) }] : []),
    ...(mintVenue ? [{ icon: Store, label: "Mint Venue", value: mintVenue }] : []),
    { icon: Calendar, label: "Mint", value: mintDate ?? "To be announced" },
  ];
  return [
    { icon: Zap, label: "Chain", value: SITE_CONFIG.chain },
    { icon: Users, label: "Origins", value: String(ORIGINS.length) },
    { icon: Layers, label: "Trait variants", value: String(getTraitTotals().genderSpecific) },
    ...mint,
  ];
}

export function TrustBar() {
  return (
    <section aria-label="Collection facts" className="relative border-y border-white/5 bg-[#0f0f0f]">
      <dl className="max-w-7xl mx-auto grid grid-cols-2 gap-x-6 gap-y-5 px-4 py-5 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-14 sm:px-6 lg:px-8">
        {getFacts().map((fact) => (
          <div key={fact.label} className="flex items-center gap-3">
            <fact.icon className="w-4 h-4 shrink-0 text-white/50" aria-hidden />
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-widest text-white/60">{fact.label}</dt>
              <dd className="font-mono text-sm font-semibold text-white/90">{fact.value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
