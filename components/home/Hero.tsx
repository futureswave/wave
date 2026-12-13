"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Particles } from "@/components/ui/particles";
import { Button, ButtonArrow } from "@/components/ui/Button";
import { SITE_CONFIG } from "@/lib/config/links";

/**
 * PRD 7.01 — the first five seconds. The key art is the hero: the cast, full
 * bleed, with the headline on a scrim to the left. Enters once on load; nothing
 * here moves with the scroll.
 */
export function Hero() {
  const reduceMotion = useReducedMotion();
  const enter = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section className="relative min-h-[100svh] flex items-end sm:items-center overflow-hidden">
      {/* Key art */}
      <motion.div
        className="absolute inset-0 z-0"
        {...(reduceMotion
          ? {}
          : {
              initial: { opacity: 0, scale: 1.04 },
              animate: { opacity: 1, scale: 1 },
              transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] as const },
            })}
      >
        <Image
          src="/images/optimized/background.webp"
          alt="The VANTH cast mid-battle above a ruined fortress"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[65%_center]"
        />
      </motion.div>

      {/* Scrims: left for the copy, bottom to settle into the page. */}
      <div
        className="absolute inset-0 z-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/75 to-[#0a0a0a]/10 sm:via-[#0a0a0a]/60 sm:to-transparent"
        aria-hidden
      />
      <div
        className="absolute inset-x-0 bottom-0 z-0 h-2/5 bg-gradient-to-t from-[#0a0a0a] to-transparent"
        aria-hidden
      />

      <Particles
        className="absolute inset-0 z-0"
        quantity={40}
        ease={80}
        color="#ffffff"
        size={0.4}
        staticity={40}
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 pt-32 sm:py-24">
        <div className="max-w-xl">
          <motion.p
            {...enter(0.1)}
            className="font-mono text-xs uppercase tracking-[0.3em] text-white/70 mb-5"
          >
            We remember
          </motion.p>

          <motion.h1
            {...enter(0.18)}
            className="text-[2.6rem] sm:text-7xl font-bold text-white tracking-display uppercase leading-[0.98]"
          >
            Enter the
            <br />
            Vanthverse
          </motion.h1>

          <motion.p
            {...enter(0.28)}
            className="text-base sm:text-lg text-white/80 mt-6 leading-relaxed text-pretty"
          >
            Anime characters with a cyberpunk past they are still remembering.
            A collectible universe on {SITE_CONFIG.chain}.
          </motion.p>

          <motion.ul
            {...enter(0.36)}
            className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/70"
          >
            <li>{SITE_CONFIG.chain}</li>
            <li aria-hidden className="text-white/50">/</li>
            <li>4 factions</li>
            <li aria-hidden className="text-white/50">/</li>
            <li>10 trait categories</li>
          </motion.ul>

          <motion.div
            {...enter(0.44)}
            className="mt-10 flex flex-col sm:flex-row gap-3"
          >
            <Button href="/whitelist">
              Request Access <ButtonArrow />
            </Button>
            <Button href="/universe" variant="secondary">
              Explore the Universe
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
