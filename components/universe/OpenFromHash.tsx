"use client";

import { useEffect } from "react";

/**
 * Opens the Origin's <details> when the URL points at it (/universe#frostbite,
 * also where the old /origins/<slug> pages redirect), then brings it into view.
 */
export function OpenFromHash({ ids }: { ids: string[] }) {
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!ids.includes(id)) return;
      const el = document.getElementById(id);
      const details = el?.querySelector("details");
      if (!el || !details) return;
      details.open = true;
      el.scrollIntoView({ block: "start" });
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [ids]);
  return null;
}
