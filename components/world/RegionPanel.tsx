"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import type { Region } from "@/lib/content/regions";
import { Button, ButtonArrow } from "@/components/ui/Button";

type PanelProps = {
  region: Region | null;
  index: number;
  total: number;
  onClose: () => void;
};

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * The region dossier. Plain HTML over the canvas: a side sheet on desktop, a
 * bottom sheet on phones. Closes on X, Escape and a click outside; traps focus
 * while open and hands it back on close.
 */
export function RegionPanel({ region, index, total, onClose }: PanelProps) {
  const reduce = useReducedMotion();
  // Mount the portal only after hydration, so server and client markup match.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // Portalled to <body>: the page content sits in a z-10 stacking context
  // below the fixed Sidebar, and the dialog has to cover both.
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {region && (
        <PanelBody key={region.id} region={region} index={index} total={total} onClose={onClose} reduce={!!reduce} />
      )}
    </AnimatePresence>,
    document.body,
  );
}

function PanelBody({
  region,
  index,
  total,
  onClose,
  reduce,
}: Omit<PanelProps, "region"> & { region: Region; reduce: boolean }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = `region-title-${region.id}`;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus({ preventScroll: true });
    };
  }, [onClose]);

  const accent = region.color;
  // Only rendered after a user action, so window is always there.
  const desktop = window.matchMedia("(min-width: 768px)").matches;
  const enter = reduce ? { opacity: 0 } : desktop ? { opacity: 0, x: 60 } : { opacity: 0, y: 60 };
  const num = String(index + 1).padStart(2, "0");
  const lat = (region.position.y * 100).toFixed(1);
  const lon = (region.position.x * 100).toFixed(1);

  return (
    <>
      {/* Outside click target. Light, so the focused region stays visible. */}
      <motion.div
        className="fixed inset-0 z-[60] bg-black/25 md:bg-gradient-to-l md:from-black/50 md:via-black/10 md:to-transparent"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
        aria-hidden
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="fixed z-[61] flex flex-col overflow-hidden border-white/10 bg-[#0a0a0a]/92 backdrop-blur-xl
          inset-x-0 bottom-0 max-h-[64dvh] rounded-t-md border-t
          md:inset-x-auto md:right-0 md:top-0 md:bottom-0 md:max-h-none md:w-[440px] md:rounded-none md:border-t-0 md:border-l"
        style={{ boxShadow: `0 0 80px -20px ${accent}55` }}
        initial={enter}
        animate={{ opacity: 1, x: 0, y: 0 }}
        exit={enter}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Accent rail */}
        <div className="h-px w-full shrink-0" style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }} />

        {/* Mobile grab handle */}
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-white/15 md:hidden" aria-hidden />

        <button
          ref={closeRef}
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex md:right-5 md:top-6 h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black/55 text-white/90 transition-colors hover:bg-black/80 hover:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/60"
          aria-label="Close region and return to the map"
        >
          <X className="h-5 w-5" />
        </button>

        <div
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-color:rgba(255,255,255,0.2)_transparent] [scrollbar-width:thin]"
          data-lenis-prevent
          tabIndex={0}
          aria-label={`${region.name} story`}
        >
        <header className="relative shrink-0 overflow-hidden px-6 pb-6 pt-5 md:px-8 md:pt-10 scanlines">
          {region.cover && (
            <div className="absolute inset-x-0 top-0 h-52 md:h-72" aria-hidden>
              <Image
                src={region.cover}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 520px"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/45 via-transparent via-40% to-[#0a0a0a]" />
            </div>
          )}
          <div className="relative flex items-start justify-between gap-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.9)]">
              Region {num} <span className="text-white/80">/ {String(total).padStart(2, "0")}</span>
            </p>
          </div>

          <div className={`relative flex items-center gap-5 ${region.cover ? "mt-20 md:mt-36" : "mt-4"}`}>
            <div className="relative h-16 w-16 shrink-0">
              <div
                className="absolute -inset-2 rounded-full opacity-60 blur-xl"
                style={{ background: "#5B6CFF" }}
                aria-hidden
              />
              <Image src={region.icon} alt="" width={64} height={64} className="relative h-16 w-16" />
            </div>
            <div className="min-w-0">
              <h2 id={titleId} className="text-5xl uppercase leading-none tracking-display text-white md:text-6xl">
                {region.name}
              </h2>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.25em] text-white/65">
                LAT {lat} · LON {lon}
              </p>
            </div>
          </div>

          <p className="relative mt-6 border-l-2 pl-4 text-base italic leading-snug text-white/85" style={{ borderColor: accent }}>
            {region.tagline}
          </p>

          {region.origin && (
            <p className="relative mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.25em] text-white/50">
              <span>
                Realm of the <span className="text-white/85">{region.origin.type}</span>
              </span>
              <Link
                href={`/universe#${region.origin.slug}`}
                className="inline-flex min-h-11 items-center text-[#a78bfa] transition-colors hover:text-white md:min-h-0"
              >
                Read the Origin →
              </Link>
            </p>
          )}
        </header>

        <div className="px-6 pb-6 md:px-8">
          <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-white/65">// Archive record</p>
          <div className="space-y-4 text-[15px] leading-relaxed text-white/70">
            {region.story.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          {region.images.length > 0 && (
            <div className="mt-8">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.3em] text-white/65">// Visual record</p>
              <div className="grid grid-cols-2 gap-2">
                {region.images.map((img, i) => (
                  <div
                    key={img.src}
                    className={`relative overflow-hidden rounded-sm border border-white/10 ${i === 0 ? "col-span-2 aspect-[16/9]" : "aspect-square"}`}
                  >
                    <Image src={img.src} alt={img.alt} fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        </div>

        {region.nftLink && (
          <footer className="shrink-0 border-t border-white/[0.06] px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-8 md:py-5">
            <Button href={region.nftLink} className="w-full">
              View {region.name} NFTs <ButtonArrow />
            </Button>
          </footer>
        )}
      </motion.div>
    </>
  );
}
