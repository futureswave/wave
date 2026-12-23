import { PageHero } from "@/components/ui/PageHero";
import { getCharacters } from "@/lib/content/collection";
import { CollectionExplorer } from "@/components/collection/CollectionExplorer";

// The original character explorer. /collection now hosts the trait anatomy
// view, so this lives on at /collection/archive — unlinked and unindexed, but
// still resolving so the character records and /collection/[id] keep working.
export const metadata = {
  title: "Collection Archive",
  description:
    "The First Generation. Every VANTH carries a unique identity — type, faction, memory, and a record of its own.",
  robots: { index: false, follow: false },
};

export default function CollectionArchivePage() {
  const characters = getCharacters();

  return (
    <div className="relative">
      <PageHero
        eyebrow="The First Generation"
        title="Archive"
        lead="Not a grid of assets. A register of characters, each one a mind that found its way out after the Severance."
        art="/images/optimized/background2.webp"
        focus="center 20%"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <CollectionExplorer characters={characters} />
      </div>
    </div>
  );
}
