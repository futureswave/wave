import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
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
      <div
        className="pointer-events-none fixed top-0 right-0 bottom-0 left-0 md:left-14 z-0"
        aria-hidden
      >
        <Image
          src="/images/optimized/background.webp"
          alt=""
          fill
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#0a0a0a]/90" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
        {/* Header */}
        <div className="text-center mb-10">
          <p className="text-xs font-mono tracking-[0.3em] uppercase text-white/60 mb-3">
            Join the early collective
          </p>
          <h1 className="text-[1.7rem] sm:text-5xl font-bold uppercase tracking-display text-white mb-4">
            Request access to
            <br />
            the Vanthverse
          </h1>
          <p className="text-white/75 leading-relaxed max-w-md mx-auto">
            VANTH access is invite-only. An Access Code lets you apply, but acceptance is not guaranteed.
          </p>
        </div>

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
