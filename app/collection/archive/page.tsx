import Image from "next/image";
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
      <div
        className="pointer-events-none fixed top-0 right-0 bottom-0 left-0 md:left-14 z-0"
        aria-hidden
      >
        <Image
          src="/images/optimized/background.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#0a0a0a]/90" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <header className="mb-12">
          <p className="text-xs font-mono tracking-[0.3em] uppercase text-white/60 mb-3">
            The First Generation
          </p>
          <h1 className="text-4xl sm:text-6xl font-bold text-white uppercase tracking-display mb-4">
            Archive
          </h1>
          <p className="text-white/55 max-w-xl text-lg leading-relaxed">
            Not a grid of assets. A register of characters — each one a
            mind that found its way out after the Severance.
          </p>
        </header>

        <CollectionExplorer characters={characters} />
      </div>
    </div>
  );
}
