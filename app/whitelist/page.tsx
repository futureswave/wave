import { PageHero } from "@/components/ui/PageHero";
import { pageMetadata } from "@/lib/seo";
import { Shield } from "lucide-react";
import { AccessFlow } from "@/components/access/AccessFlow";
import { ScamWarningBanner } from "@/components/ui/ScamWarningBanner";

export const metadata = pageMetadata({
  title: "Request Access",
  description:
    "Join the early VANTH Collective on Solana. Apply with an Access Code. No wallet connection, no payment.",
  path: "/whitelist",
});

export default function WhitelistPage() {
  return (
    <div className="relative min-h-screen">
      <PageHero
        width="max-w-3xl"
        eyebrow="Join the early collective"
        title="Request access"
        lead="VANTH access is invite-only. An Access Code lets you apply, but acceptance is not guaranteed."
        art="/images/regions/veyra.webp"
      />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
        {/* Scam warning */}
        <ScamWarningBanner compact />

        {/* Interactive flow (client component) */}
        <AccessFlow />

        {/* Privacy notice */}
        <div className="bg-[#111111] border border-white/5 rounded-sm p-5">
          <div className="flex items-start gap-3">
            <Shield className="w-4 h-4 text-white/55 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-mono text-white/70 uppercase tracking-wider mb-2">
                Privacy Notice
              </p>
              <ul className="space-y-1 text-xs text-white/65 leading-relaxed">
                <li>We store: wallet address, X username, and Discord username.</li>
                <li>Purpose: Whitelist processing and eligibility review.</li>
                <li>No email is collected. Data is not sold or shared with third parties.</li>
                <li>Site visits are counted anonymously, without cookies. Your details are never part of it.</li>
                <li>Stored securely with no public read access.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
