import Image from "next/image";
import { Hero } from "@/components/home/Hero";
import { TrustBar } from "@/components/home/TrustBar";
import { WhatIsVanth } from "@/components/home/WhatIsVanth";
import { OriginsSection } from "@/components/home/OriginsSection";
import { WorldSection } from "@/components/home/WorldSection";
import { CollectiveSection } from "@/components/home/CollectiveSection";
import { EvolutionSection } from "@/components/home/EvolutionSection";
import { RequestAccessCTA } from "@/components/home/RequestAccessCTA";
import { SecurityFAQ } from "@/components/home/SecurityFAQ";

// hero → what is VANTH → origins → world map → passport & collective → evolution →
// request access → security & FAQ.
export default function HomePage() {
  return (
    <div className="relative">
      {/* Page ground below the hero: the key art, held far back so copy reads. */}
      <div
        className="pointer-events-none fixed top-0 right-0 bottom-0 left-0 md:left-14 z-0"
        aria-hidden
      >
        <Image
          src="/images/optimized/background2.webp"
          alt=""
          fill
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[#0a0a0a]/92" />
      </div>

      <div className="relative z-10">
        <Hero />
        <TrustBar />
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
