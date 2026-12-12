import { getFeaturedCharacters } from "@/lib/content/collection";
import { CharacterCard } from "@/components/collection/CharacterCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button, ButtonArrow } from "@/components/ui/Button";

/** PRD 7.02 — the first generation, straight after the hero. */
export function CollectionPreview() {
  const characters = getFeaturedCharacters(6);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28">
      <SectionHeading
        eyebrow="The First Generation"
        title="Every VANTH carries a unique identity"
        lead="Six of the first to wake after the Severance. Hover to read what they remember."
        align="left"
        action={
          <Button href="/collection" variant="link" className="hidden sm:inline-flex">
            Explore the collection <ButtonArrow />
          </Button>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {characters.map((character, i) => (
          <CharacterCard
            key={character.id}
            character={character}
            priority={i < 2}
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 16vw"
          />
        ))}
      </div>

      <div className="mt-8 sm:hidden">
        <Button href="/collection" variant="secondary" className="w-full">
          Explore the collection
        </Button>
      </div>
    </section>
  );
}
