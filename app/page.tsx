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
import { getFaqs } from "@/lib/content/faq";
import { getMintSettings } from "@/lib/site-settings";

// Saving /admin/settings refreshes this page at once; the interval is a safety net.
export const revalidate = 300;

// hero → mint countdown → what is VANTH → origins → world map → passport & collective → evolution →
// request access → security & FAQ.
export default async function HomePage() {
  const mint = await getMintSettings();
  return (
    <div className="relative">

      <div className="relative z-10">
        <Hero />
        <TrustBar supply={mint.supply} mintVenue={mint.mintVenue} />
        <MintCountdown mintDate={mint.mintDate} mintUrl={mint.mintUrl} />
        <WhatIsVanth />
        <OriginsSection />
        <WorldSection />
        <CollectiveSection />
        <EvolutionSection />
        <RequestAccessCTA />
        <SecurityFAQ
          faqs={getFaqs(mint).filter((f) => f.featured)}
          mintVenue={mint.mintVenue}
          mintUrl={mint.mintUrl}
        />
      </div>
    </div>
  );
}
