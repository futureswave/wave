"use client";

import { useEffect } from "react";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { trackEvent } from "@/lib/analytics";
import { SOCIAL_LINKS } from "@/lib/config/links";

/** Admin pages are not counted, and wallet addresses and query strings never leave the site. */
function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url);
  if (url.pathname.startsWith("/admin")) return null;
  url.pathname = url.pathname.replace(/^\/verse\/u\/[^/]+/, "/verse/u/wallet");
  url.search = "";
  return { ...event, url: url.toString() };
}

/** Vercel Web Analytics (cookieless), plus one listener for every Discord and X link. */
export function SiteAnalytics() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const href = e.target instanceof Element ? e.target.closest("a")?.href : undefined;
      if (href === SOCIAL_LINKS.discord.url) trackEvent("click_social_discord");
      else if (href === SOCIAL_LINKS.x.url) trackEvent("click_social_x");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return <Analytics beforeSend={beforeSend} />;
}
