import { PageHero } from "@/components/ui/PageHero";
import { ChevronDown } from "lucide-react";
import { ScamWarningBanner } from "@/components/ui/ScamWarningBanner";
import { SOCIAL_LINKS } from "@/lib/config/links";
import { getFaqs } from "@/lib/content/faq";
import { pageMetadata } from "@/lib/seo";
import { getMintSettings } from "@/lib/site-settings";

// Saving /admin/settings refreshes this page at once; the interval is a safety net.
export const revalidate = 300;

export const metadata = pageMetadata({
  title: "FAQ",
  description:
    "What VANTH is, how to request access, which chain it is on, what is known about the mint, and how to stay safe from scams.",
  path: "/faq",
});

// Native <details>: the answers are in the HTML and it works without JavaScript.
function FAQItem({ q, a, index }: { q: string; a: string; index: number }) {
  return (
    <details className="group border border-white/5 rounded-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/3 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-3">
          <span className="text-white/60 text-xs font-mono w-5 shrink-0">{String(index + 1).padStart(2, "0")}</span>
          <span className="text-sm font-semibold text-white">{q}</span>
        </span>
        <ChevronDown
          aria-hidden
          className="w-4 h-4 text-white/55 shrink-0 transition-transform duration-200 group-open:rotate-180"
        />
      </summary>
      <p className="px-5 pb-5 pl-[3.25rem] text-white/75 text-sm leading-relaxed">{a}</p>
    </details>
  );
}

export default async function FAQPage() {
  const faqs = getFaqs(await getMintSettings());
  return (
    <div className="relative">
      <PageHero
        width="max-w-3xl"
        title="FAQ"
        lead="Common questions answered. If yours is not here, ask in our Discord."
        art="/images/optimized/vision3.webp"
        kind="cutout"
      />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-8">
        <ScamWarningBanner compact />
      </div>

      <div className="space-y-2">
        {faqs.map((faq, i) => (
          <FAQItem key={faq.q} q={faq.q} a={faq.a} index={i} />
        ))}
      </div>

      <div className="mt-10 p-5 rounded-sm bg-white/3 border border-white/8 text-center">
        <p className="text-white/60 text-sm">
          Still have questions?{" "}
          <a href={SOCIAL_LINKS.discord.url} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white hover:underline font-semibold transition-colors">
            Join our Discord
          </a>{" "}
          and ask the community or team.
        </p>
      </div>
      </div>
    </div>
  );
}
