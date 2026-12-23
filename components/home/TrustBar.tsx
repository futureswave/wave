import { Zap, Store, Shield, Users, Layers } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config/links";
import { ORIGINS } from "@/lib/content/origins";
import { getTraitTotals } from "@/lib/content/traits";

type Fact = { icon: typeof Zap; label: string; value: string };

// Supply and venue are set in /admin/settings and appear once announced.
// The mint date has its own section (MintCountdown).
type Props = { supply: string | null; mintVenue: string | null };

function getFacts({ supply, mintVenue }: Props): Fact[] {
  const mint: Fact[] = [
    ...(supply ? [{ icon: Shield, label: "Supply", value: supply }] : []),
    ...(mintVenue ? [{ icon: Store, label: "Mint Venue", value: mintVenue }] : []),
  ];
  return [
    { icon: Zap, label: "Chain", value: SITE_CONFIG.chain },
    { icon: Users, label: "Origins", value: String(ORIGINS.length) },
    { icon: Layers, label: "Trait variants", value: String(getTraitTotals().genderSpecific) },
    ...mint,
  ];
}

export function TrustBar(props: Props) {
  return (
    <section aria-label="Collection facts" className="relative border-y border-white/5 bg-[#0f0f0f]">
      <dl className="max-w-7xl mx-auto grid grid-cols-2 gap-x-6 gap-y-5 px-4 py-5 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-14 sm:px-6 lg:px-8">
        {getFacts(props).map((fact) => (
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
