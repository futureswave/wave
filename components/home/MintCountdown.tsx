"use client";

import { useEffect, useState } from "react";
import { MINT_DATE, SOCIAL_LINKS } from "@/lib/config/links";
import { Button, ButtonArrow } from "@/components/ui/Button";

const UNITS = [
  { label: "Days", ms: 86_400_000 },
  { label: "Hours", ms: 3_600_000 },
  { label: "Minutes", ms: 60_000 },
  { label: "Seconds", ms: 1_000 },
];

function split(ms: number): string[] {
  let rest = ms;
  return UNITS.map((unit) => {
    const n = Math.floor(rest / unit.ms);
    rest -= n * unit.ms;
    return String(n).padStart(2, "0");
  });
}

/**
 * Mint countdown, driven by MINT_DATE in lib/config/links.ts. With no date it
 * shows an empty clock and says so; it never counts towards an invented date.
 */
export function MintCountdown() {
  const parsed = MINT_DATE ? Date.parse(MINT_DATE) : NaN;
  const target = Number.isNaN(parsed) ? null : parsed;

  // The page is prerendered, so the clock starts only once it is in the browser.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (target === null) return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [target]);

  const started = target !== null && now !== null && now >= target;
  const digits = target !== null && now !== null ? split(Math.max(0, target - now)) : UNITS.map(() => "--");
  const mintUrl: string | null = SOCIAL_LINKS.mintVenue.url;

  let title = "Mint date to be announced";
  let note = "The date will be published here and on our official channels. Never trust a date sent by DM.";
  if (started) {
    title = "The mint has started";
    note = "Only mint through the link on this website.";
  } else if (target !== null) {
    title = "The mint opens in";
    // Shown in the visitor's own time zone, so only after mount.
    if (now !== null) {
      note = new Date(target).toLocaleString("en", { dateStyle: "long", timeStyle: "short" }) + ", your local time.";
    }
  }

  return (
    <section
      aria-label="Mint countdown"
      className="relative overflow-hidden bg-[radial-gradient(ellipse_at_70%_50%,rgba(124,58,237,0.28),transparent_60%)]"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[5fr_6fr] lg:gap-16 lg:py-16 lg:px-8">
        <div>
          <h2 className="tracking-display text-5xl uppercase leading-[0.9] text-white text-balance sm:text-6xl">{title}</h2>
          <p className="mt-4 max-w-md leading-relaxed text-white/75">{note}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            {started && mintUrl ? (
              <Button href={mintUrl} external>
                Mint now <ButtonArrow />
              </Button>
            ) : (
              <Button href="/whitelist">
                Request Access <ButtonArrow />
              </Button>
            )}
            <Button href={SOCIAL_LINKS.x.url} external variant="secondary">
              Follow on X
            </Button>
          </div>
        </div>

        {!started && (
          // Hidden from screen readers: the heading and note already say it, without a number every second.
          <div className="grid grid-cols-4 gap-2 sm:gap-3" aria-hidden>
            {UNITS.map((unit, i) => (
              <div key={unit.label} className="rounded-sm border border-white/15 bg-[#0a0a0a]/70 py-5 text-center sm:py-8">
                <span
                  className={`tracking-display block text-5xl leading-none tabular-nums sm:text-8xl ${
                    digits[i] === "--" ? "text-white/40" : "text-white"
                  }`}
                >
                  {digits[i]}
                </span>
                <span className="mt-3 block font-mono text-[10px] uppercase tracking-widest text-white/65 sm:text-xs">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
