"use client";

import { useState } from "react";
import { ChevronDown, ExternalLink, ShieldAlert } from "lucide-react";
import { SOCIAL_LINKS } from "@/lib/config/links";
import type { FAQEntry } from "@/lib/content/faq";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button, ButtonArrow } from "@/components/ui/Button";

/**
 * PRD 7.10 + 7.11 — verify VANTH, then the questions people ask first.
 * URLs come from lib/config/links.ts and the mint settings, so this list never drifts from /social.
 */
const OFFICIAL = [
  { label: "Official Website", value: "vanthverse.com", href: "https://vanthverse.com" as string | null },
  { label: "Official X", value: SOCIAL_LINKS.x.handle, href: SOCIAL_LINKS.x.url },
  { label: "Official Discord", value: SOCIAL_LINKS.discord.url.replace("https://", ""), href: SOCIAL_LINKS.discord.url },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="border-b border-white/10">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full min-h-14 flex items-center justify-between gap-4 py-4 text-left text-white hover:text-white/80 transition-colors"
        aria-expanded={open}
      >
        <span className="font-semibold">{q}</span>
        <ChevronDown
          className={`w-4 h-4 text-white/60 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>
      {open && <p className="pb-5 text-white/70 text-sm leading-relaxed">{a}</p>}
    </li>
  );
}

export function SecurityFAQ({
  faqs,
  mintVenue,
  mintUrl,
}: {
  faqs: FAQEntry[];
  mintVenue: string | null;
  mintUrl: string | null;
}) {
  const official = [...OFFICIAL, { label: "Official Mint", value: mintVenue ?? (mintUrl ? "Open mint" : "TBA"), href: mintUrl }];
  return (
    <section
      id="security"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 border-t border-white/5 scroll-mt-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        <div>
          <SectionHeading
            eyebrow="Security"
            title="Verify VANTH"
            lead="These are the only channels we operate. Anything else is not us, however convincing it looks."
            align="left"
          />

          <ul className="divide-y divide-white/10 border-y border-white/10 mb-6">
            {official.map((item) => (
              <li key={item.label} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 py-3 min-h-14">
                <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/60">
                  {item.label}
                </span>
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 font-mono text-sm text-white hover:text-white/75 transition-colors break-all"
                  >
                    {item.value} <ExternalLink className="w-3 h-3" aria-hidden />
                  </a>
                ) : (
                  <span className="font-mono text-sm text-white/70">{item.value}</span>
                )}
              </li>
            ))}
          </ul>

          <div className="rounded-sm border border-signal/40 bg-signal/[0.08] p-5 flex items-start gap-3 mb-6">
            <ShieldAlert className="w-5 h-5 text-[#c4b5fd] shrink-0 mt-0.5" aria-hidden />
            <div className="text-sm leading-relaxed text-white/80">
              <p className="font-bold text-white mb-1 font-mono uppercase tracking-widest text-xs">
                Never trust unofficial links
              </p>
              <p>VANTH will never ask for your seed phrase. We will never DM you first on any platform.</p>
            </div>
          </div>

          <Button href="/social" variant="link">
            View all official links <ButtonArrow />
          </Button>
        </div>

        <div>
          <SectionHeading eyebrow="FAQ" title="Questions, answered" align="left" />
          <ul className="border-t border-white/10 mb-6">
            {faqs.map((faq) => (
              <FAQItem key={faq.q} q={faq.q} a={faq.a} />
            ))}
          </ul>
          <Button href="/faq" variant="link">
            Read all FAQs <ButtonArrow />
          </Button>
        </div>
      </div>
    </section>
  );
}
