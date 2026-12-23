"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Globe, Home, Layers, Map, Menu, Trophy, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ComingSoonBadge } from "@/components/ui/TBABadge";

// PRD 6 — primary information architecture.
const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/universe", label: "Universe", icon: Globe },
  { href: "/world", label: "World", icon: Map },
  { href: "/collection", label: "Collection", icon: Layers },
  { href: "/verse", label: "Verse", icon: Trophy },
];

// Secondary links, surfaced only in the expanded drawer.
const SECONDARY_LINKS = [
  { href: "/faq", label: "FAQ" },
  { href: "/social", label: "Official Links" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLButtonElement>(null);

  // Drawer: focus moves in on open, Esc closes it, focus returns to the menu button.
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    // Only one of the two menu buttons is displayed at a time.
    const menu = menuRef.current?.offsetParent ? menuRef.current : mobileMenuRef.current;
    return () => {
      window.removeEventListener("keydown", onKey);
      menu?.focus();
    };
  }, [open]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      {/* Mobile: a top bar, so pages keep the full screen width. */}
      <header className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b border-white/[0.06] bg-[#0a0a0a] pl-4 pr-1.5 md:hidden">
        <Link href="/" aria-label="VANTH home" className="flex min-h-11 items-center gap-2">
          <Image src="/images/gallery/logo.png" alt="" width={26} height={26} className="h-6 w-6 object-contain" />
          <span className="font-mono text-sm font-bold tracking-[0.2em] text-white">VANTH</span>
        </Link>
        <div className="flex items-center gap-1">
          <Link
            href="/whitelist"
            className="flex min-h-9 items-center rounded-sm bg-white px-3 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-black"
          >
            Request Access
          </Link>
          <button
            ref={mobileMenuRef}
            onClick={() => setOpen(true)}
            className="flex h-11 w-11 items-center justify-center text-white/80"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="site-drawer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      <aside className="fixed left-0 top-0 h-dvh w-14 bg-[#0a0a0a] border-r border-white/[0.06] z-50 hidden md:flex flex-col items-center py-5">
        <button
          ref={menuRef}
          onClick={() => setOpen(true)}
          className="flex h-11 w-11 items-center justify-center text-white/70 hover:text-white transition-colors"
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="site-drawer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link href="/" className="mt-4 block hover:opacity-80 transition-opacity">
          <Image
            src="/images/gallery/logo.png"
            alt="VANTH"
            width={32}
            height={32}
            className="w-8 h-8 object-contain"
          />
        </Link>

        <nav className="flex-1 flex flex-col items-center justify-center mt-4" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-label={link.label}
                aria-current={active ? "page" : undefined}
                className="group relative flex h-11 w-11 items-center justify-center"
              >
                <link.icon
                  aria-hidden
                  className={`h-[18px] w-[18px] transition-colors duration-200 ${
                    active ? "text-white" : "text-white/50 group-hover:text-white group-focus-visible:text-white"
                  }`}
                />
                {active && <span aria-hidden className="absolute -left-1.5 h-5 w-0.5 bg-white" />}
                {/* Label slides out on hover and keyboard focus. */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute left-full ml-2 whitespace-nowrap rounded-sm border border-white/10 bg-[#0a0a0a] px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-white opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0"
                >
                  {link.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* The one action the site exists for stays on screen everywhere. */}
        <Link
          href="/whitelist"
          aria-label="Request Access"
          aria-current={isActive(pathname, "/whitelist") ? "page" : undefined}
          className="flex h-28 w-9 items-center justify-center rounded-sm bg-white font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-black transition-shadow hover:shadow-[0_0_24px_rgba(124,58,237,0.6)]"
        >
          <span className="rotate-180 [writing-mode:vertical-rl]">Access</span>
        </Link>
      </aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="fixed inset-0 z-[99] bg-black/50"
              onClick={() => setOpen(false)}
            />

            <motion.div
              id="site-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="fixed inset-y-0 left-0 w-72 z-[100] bg-[#0a0a0a] border-r border-white/[0.06] flex flex-col"
            >
              <button
                ref={closeRef}
                onClick={() => setOpen(false)}
                className="absolute top-4 right-3 flex h-11 w-11 items-center justify-center text-white/70 hover:text-white transition-colors"
                aria-label="Close menu"
              >
                <X className="w-6 h-6" />
              </button>

              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="absolute top-5 left-6 flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <Image
                  src="/images/gallery/logo.png"
                  alt="VANTH"
                  width={36}
                  height={36}
                  className="w-9 h-9 object-contain"
                />
                <span className="text-sm font-bold tracking-[0.3em] text-white/60 font-mono">
                  VANTH
                </span>
              </Link>

              <nav className="flex flex-col justify-center pl-10 gap-1 flex-1">
                {NAV_LINKS.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.04 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      aria-current={isActive(pathname, link.href) ? "page" : undefined}
                      className={`block text-4xl font-bold tracking-tight leading-tight transition-colors duration-150 ${
                        isActive(pathname, link.href)
                          ? "text-white"
                          : "text-white/65 hover:text-white"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}

                <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 pr-8">
                  {SECONDARY_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={`inline-flex min-h-11 items-center font-mono text-xs tracking-widest uppercase transition-colors ${
                        pathname === link.href
                          ? "text-white"
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </nav>

              <div className="pb-8 pl-10 flex flex-col gap-3">
                <Link
                  href="/stake"
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center gap-2 px-4 text-sm font-mono border border-white/15 text-white/70 hover:border-white/40 hover:text-white transition-all rounded-sm w-fit"
                >
                  Stake <ComingSoonBadge />
                </Link>

                <Link
                  href="/whitelist"
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center px-5 font-mono text-xs font-bold uppercase tracking-[0.18em] bg-white text-black hover:-translate-y-px active:translate-y-px transition-transform rounded-sm w-fit"
                >
                  Request Access
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}