"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BookOpen, IdCard, Swords, Trophy } from "lucide-react";
import { VerseProvider } from "./VerseProvider";
import { ConnectWallet } from "./ConnectWallet";

const TABS = [
  { href: "/verse", label: "Leaderboard", icon: Trophy },
  { href: "/verse/quests", label: "Quests", icon: Swords },
  { href: "/verse/passport", label: "Passport", icon: IdCard },
  { href: "/verse/rules", label: "Rules", icon: BookOpen },
];

export function VerseShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const active = (href: string) =>
    href === "/verse" ? pathname === "/verse" : pathname.startsWith(href);

  return (
    <VerseProvider>
      <div className="relative min-h-screen">
        {/* Key art held far back, a violet glow at the top, scanlines over it. */}
        <div className="pointer-events-none fixed top-0 right-0 bottom-0 left-0 md:left-14 z-0" aria-hidden>
          <Image
            src="/images/optimized/background2.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-top"
          />
          <div className="absolute inset-0 bg-[#0a0a0a]/[0.93]" />
          <div className="absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.22),transparent_65%)]" />
          <div className="scanlines absolute inset-0 opacity-40" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 lg:px-8">
          <header className="sticky top-14 md:top-0 z-20 -mx-4 mb-10 border-b border-white/[0.06] bg-[#0a0a0a]/75 px-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
            <div className="flex items-center justify-between gap-4 py-3">
              <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-white/70">
                <span className="relative flex h-2 w-2" aria-hidden>
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60 motion-reduce:hidden" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
                </span>
                VANTH Verse
                <span className="hidden text-white/50 sm:inline">/ signal never dies</span>
              </p>
              <ConnectWallet compact />
            </div>
            <nav className="flex gap-1 overflow-x-auto [scrollbar-width:none]" aria-label="Verse sections">
              {TABS.map((t) => {
                const on = active(t.href);
                const Icon = t.icon;
                return (
                  <Link
                    key={t.href}
                    href={t.href}
                    aria-current={on ? "page" : undefined}
                    className={`flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-3 font-mono text-xs uppercase tracking-[0.2em] transition-colors sm:px-4 ${
                      on ? "border-signal text-white" : "border-transparent text-white/65 hover:text-white"
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${on ? "text-[#a78bfa]" : ""}`} aria-hidden />
                    {t.label}
                  </Link>
                );
              })}
            </nav>
          </header>
          {children}
        </div>
      </div>
    </VerseProvider>
  );
}
