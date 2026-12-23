"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

// PRD 7.01 / 11 — the boot sequence. Short (about 1.2 s), skippable, shown once
// per session, and never shown to people who ask for reduced motion. Homepage
// only: someone arriving on a shared link goes straight to that page.
const BOOT_LINES = [
  { at: 0, text: "CONNECTING..." },
  { at: 55, text: "SIGNAL FOUND." },
  { at: 100, text: "WELCOME BACK." },
];

const DURATION = 1200;
const SEEN_KEY = "vanth_intro_seen";

export function IntroScreen() {
  const isHome = usePathname() === "/";
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  const finish = useCallback(() => {
    setVisible(false);
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      // Storage blocked: the intro simply shows again next visit.
    }
  }, []);

  useEffect(() => {
    if (!isHome) return;
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(SEEN_KEY);
    } catch {
      seen = false;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) return;

    setVisible(true);
    const start = performance.now();
    let frame = 0;
    let done: ReturnType<typeof setTimeout> | undefined;

    const tick = (now: number) => {
      const raw = Math.min((now - start) / DURATION, 1);
      setProgress((1 - Math.pow(1 - raw, 2)) * 100);
      if (raw < 1) frame = requestAnimationFrame(tick);
      else done = setTimeout(finish, 250);
    };
    frame = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") finish();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(frame);
      if (done) clearTimeout(done);
      window.removeEventListener("keydown", onKey);
    };
  }, [finish, isHome]);

  const revealed = BOOT_LINES.filter((line) => progress >= line.at);

  return (
    <AnimatePresence>
      {visible && isHome && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className="fixed inset-0 z-[9999] bg-[#0a0a0a] flex flex-col items-center justify-center select-none overflow-hidden scan-sweep"
          role="status"
          aria-label="Entering the VANTHVERSE"
          onClick={finish}
        >
          <div className="relative flex flex-col items-center gap-8 px-6">
            <Image
              src="/images/gallery/logo.png"
              alt="VANTH"
              width={280}
              height={100}
              className="w-auto h-14 sm:h-16"
              priority
            />

            <div className="h-16 w-56 sm:w-72 flex flex-col justify-end gap-1">
              {revealed.map((line) => (
                <p
                  key={line.text}
                  className="font-mono text-[11px] sm:text-xs tracking-[0.2em] text-white/70"
                >
                  {line.text}
                </p>
              ))}
            </div>

            <div className="w-56 sm:w-72">
              <div className="h-px bg-white/10 w-full overflow-hidden rounded-full">
                <div
                  className="h-full bg-gradient-to-r from-white/80 to-white/30"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={finish}
            className="absolute bottom-8 right-8 min-h-11 px-4 font-mono text-xs uppercase tracking-[0.2em] text-white/70 hover:text-white transition-colors"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
