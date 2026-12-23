import { Hero } from "@/components/home/Hero";
import { MintCountdown } from "@/components/home/MintCountdown";
import { TrustBar } from "@/components/home/TrustBar";
import { WhatIsVanth } from "@/components/home/WhatIsVanth";
import { OriginsSection } from "@/components/home/OriginsSection";
import { WorldSection } from "@/components/home/WorldSection";
import { CollectiveSection } from "@/components/home/CollectiveSection";
import { EvolutionSection } from "@/components/home/EvolutionSection";
import { RequestAccessCTA } from "@/components/home/RequestAccessCTA";
import { SecurityFAQ } from "@/components/home/SecurityFAQ";

// hero → mint countdown → what is VANTH → origins → world map → passport & collective → evolution →
// request access → security & FAQ.
export default function HomePage() {
  return (
    <div className="relative">

      <div className="relative z-10">
        <Hero />
        <TrustBar />
        <MintCountdown />
        <WhatIsVanth />
        <OriginsSection />
        <WorldSection />
        <CollectiveSection />
        <EvolutionSection />
        <RequestAccessCTA />
        <SecurityFAQ />
      </div>
    </div>
  );
}
