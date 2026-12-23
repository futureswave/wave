import type { Metadata } from "next";

const OG_IMAGE = {
  url: "/images/og/vanth-og.jpg",
  width: 1200,
  height: 630,
  alt: "The VANTH cast mid-battle above a ruined fortress",
};

/**
 * Metadata for one public page. Canonical and social tags must be set per page:
 * anything a page leaves out is inherited from the root layout, which would
 * present every page to search engines and link previews as the homepage.
 * `title` goes through the "%s — VANTH" template, so leave the brand out of it.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const social = `${title} — VANTH`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: social,
      description,
      type: "website",
      url: path,
      siteName: "VANTH",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: social,
      description,
      site: "@vanthverse",
      images: [OG_IMAGE.url],
    },
  };
}
