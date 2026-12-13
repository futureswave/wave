import type { ReactNode } from "react";

// Hidden for now: no nav, footer or sitemap links, and kept out of search.
// The route still resolves for anyone holding the URL.
export const metadata = {
  title: "Vision",
  robots: { index: false, follow: false },
};

export default function VisionLayout({ children }: { children: ReactNode }) {
  return children;
}
