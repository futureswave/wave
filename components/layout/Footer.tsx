import Link from "next/link";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { SOCIAL_LINKS, SITE_CONFIG } from "@/lib/config/links";

export function Footer() {
  return (
    <footer className="relative z-20 bg-[#0a0a0a] border-t border-white/5 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-8 mb-8">
          {/* Brand */}
          <div className="flex-1 max-w-xs">
            <div className="flex items-center gap-2 mb-3">
              <Image src="/images/gallery/logo.png" width={24} height={24} alt="" className="opacity-80" />
              <span className="text-lg font-bold tracking-[0.2em] text-white/80 font-mono">VANTH</span>
            </div>
            <p className="text-white/70 text-sm leading-relaxed mb-4">
              {SITE_CONFIG.tagline}
            </p>
            <Link
              href="/whitelist"
              className="inline-flex min-h-11 items-center px-5 font-mono text-xs font-bold uppercase tracking-[0.18em] bg-white text-black hover:-translate-y-px active:translate-y-px transition-transform rounded-sm"
            >
              Request Access
            </Link>
          </div>

          {/* Links */}
          <div className="flex gap-12">
            {/* Navigation */}
            <div>
              <p className="text-xs font-mono text-white/60 uppercase tracking-widest mb-2">Pages</p>
              <ul>
                {[
                  ["Origins", "/origins"],
                  ["Universe", "/universe"],
                  ["Sync", "/stake"],
                  ["Verse Leaderboard", "/verse"],
                  ["Quests", "/verse/quests"],
                  ["The Collective", "/collective"],
                  ["About", "/about"],
                  ["FAQ", "/faq"],
                ].map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="inline-flex min-h-10 items-center text-white/70 hover:text-white text-sm transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Community */}
            <div>
              <p className="text-xs font-mono text-white/60 uppercase tracking-widest mb-2">Community</p>
              <ul>
                <li>
                  <a href={SOCIAL_LINKS.x.url} target="_blank" rel="noopener noreferrer"
                    className="flex min-h-10 items-center gap-2 text-white/70 hover:text-white text-sm transition-colors">
                    <ExternalLink className="w-3 h-3" aria-hidden /> X (Twitter)
                  </a>
                </li>
                <li>
                  <a href={SOCIAL_LINKS.discord.url} target="_blank" rel="noopener noreferrer"
                    className="flex min-h-10 items-center gap-2 text-white/70 hover:text-white text-sm transition-colors">
                    <ExternalLink className="w-3 h-3" aria-hidden /> Discord
                  </a>
                </li>
                <li>
                  <Link href="/social" className="inline-flex min-h-10 items-center text-white/70 hover:text-white text-sm transition-colors">
                    Official Links
                  </Link>
                </li>
                <li>
                  <Link href="/#security" className="inline-flex min-h-10 items-center text-white/70 hover:text-white text-sm transition-colors">
                    Security
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-5 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-white/60 text-xs font-mono">
            © 2026 VANTH · All rights reserved
          </p>
          <p className="text-white/60 text-xs font-mono">
            Mint Venue: {SITE_CONFIG.mintVenue ?? "TBA"}
          </p>
        </div>
      </div>
    </footer>
  );
}
