import Image from "next/image";
import { Hero } from "@/components/home/Hero";
import { TrustBar } from "@/components/home/TrustBar";
import { CollectionPreview } from "@/components/home/CollectionPreview";
import { WhatIsVanth } from "@/components/home/WhatIsVanth";
import { Factions } from "@/components/home/Factions";
import { CollectiveSection } from "@/components/home/CollectiveSection";
import { EvolutionSection } from "@/components/home/EvolutionSection";
import { RequestAccessCTA } from "@/components/home/RequestAccessCTA";
import { SecurityFAQ } from "@/components/home/SecurityFAQ";

// hero → first generation → what is VANTH → factions → passport & collective →
// evolution & vision → request access → security & FAQ.
export default function HomePage() {
  return (
    <div className="relative">
      {/* Page ground below the hero: the key art, held far back so copy reads. */}
      <div
        className="pointer-events-none fixed top-0 right-0 bottom-0 left-14 z-0"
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
        <CollectionPreview />
        <WhatIsVanth />
        <Factions />
        <CollectiveSection />
        <EvolutionSection />
        <RequestAccessCTA />
        <SecurityFAQ />
      </div>
    </div>
  );
}
