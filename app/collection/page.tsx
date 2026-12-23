import { PageHero } from "@/components/ui/PageHero";
import { pageMetadata } from "@/lib/seo";
import { getTraitCategories, getTraitTotals } from "@/lib/content/traits";
import { TraitAnatomy } from "@/components/traits/TraitAnatomy";
import { NumberTicker } from "@/components/ui/number-ticker";

export const metadata = pageMetadata({
  title: "Collection",
  description:
    "The anatomy of a VANTH. Ten trait categories, four types and two genders — every variant that makes up the First Generation.",
  path: "/collection",
});

export default function CollectionPage() {
  const categories = getTraitCategories();
  const totals = getTraitTotals();

  const stats = [
    { value: totals.categories, label: "Categories" },
    { value: totals.genderSpecific, label: "Variants" },
    { value: totals.types, label: "Types" },
  ];

  return (
    <div className="relative">
      <PageHero
        eyebrow="Anatomy of a VANTH"
        title="Collection"
        lead="Every VANTH is assembled from ten layered categories. Pick a gender and a type, then follow any line back to the part of the body it belongs to."
        art="/images/optimized/vision5.webp"
        kind="cutout"
      >
          <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4 sm:gap-x-14">
            {stats.map((stat) => (
              <div key={stat.label}>
                <NumberTicker
                  value={stat.value}
                  className="block text-3xl font-bold tracking-tight text-white sm:text-4xl"
                />
                <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.25em] text-white/60">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
      </PageHero>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <TraitAnatomy categories={categories} />
      </div>
    </div>
  );
}
