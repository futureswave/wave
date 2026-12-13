import type { MetadataRoute } from "next";
import { ORIGINS } from "@/lib/content/origins";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vanthverse.com";

// Public, indexable routes (admin/api intentionally excluded).
const ROUTES = [
  "",
  "/vision",
  "/origins",
  ...ORIGINS.map((o) => `/origins/${o.slug}`),
  "/universe",
  "/collection",
  "/collective",
  "/about",
  "/faq",
  "/social",
  "/stake",
  "/whitelist",
  "/verse",
  "/verse/quests",
  "/verse/rules",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.7,
  }));
}
