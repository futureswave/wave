import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config/site-url";

// Public, indexable routes (admin/api intentionally excluded).
const ROUTES = [
  "",
  "/universe",
  "/world",
  "/collection",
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
