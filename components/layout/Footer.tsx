import Link from "next/link";
import Image from "next/image";
import { SOCIAL_LINKS } from "@/lib/config/links";

const PAGES = [
  ["Origins", "/origins"],
  ["Universe", "/universe"],
  ["Collection", "/collection"],
  ["Stake", "/stake"],
  ["Verse", "/verse"],
  ["FAQ", "/faq"],
] as const;

const LINK = "inline-flex min-h-10 items-center text-sm text-white/70 transition-colors hover:text-white";

export function Footer() {
  return (
    <footer className="relative z-20 mt-auto border-t border-white/5 bg-[#0a0a0a]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Link href="/" className="flex items-center gap-2 self-start" aria-label="VANTH home">
            <Image src="/images/gallery/logo.png" width={22} height={22} alt="" className="opacity-80" />
            <span className="font-mono text-base font-bold tracking-[0.2em] text-white/80">VANTH</span>
          </Link>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-1">
            {PAGES.map(([label, href]) => (
              <Link key={href} href={href} className={LINK}>
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/5 pt-5 font-mono text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 VANTH · All rights reserved</p>
          <div className="flex flex-wrap gap-x-5">
            <a href={SOCIAL_LINKS.x.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center hover:text-white">
              X
            </a>
            <a href={SOCIAL_LINKS.discord.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center hover:text-white">
              Discord
            </a>
            <Link href="/social" className="inline-flex min-h-10 items-center hover:text-white">
              Official Links
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
