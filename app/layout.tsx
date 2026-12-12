import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { Footer } from "@/components/layout/Footer";
import { IntroScreen } from "@/components/ui/IntroScreen";
import { SmoothScroll } from "@/components/providers/SmoothScroll";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vanthverse.com";
const DESCRIPTION =
  "Enter the VANTHVERSE — a collectible universe where anime, cyberpunk, and digital identity converge.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "VANTH — Enter the Vanthverse",
    template: "%s — VANTH",
  },
  description: DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
  openGraph: {
    title: "VANTH — Enter the Vanthverse",
    description: DESCRIPTION,
    type: "website",
    url: SITE_URL,
    siteName: "VANTH",
    images: [
      {
        url: "/images/optimized/banner.jpg",
        width: 1200,
        height: 630,
        alt: "VANTH — enter the Vanthverse",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VANTH — Enter the Vanthverse",
    description: DESCRIPTION,
    site: "@vanthverse",
    images: ["/images/optimized/banner.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} antialiased`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-16 focus:top-3 focus:z-[10000] focus:rounded-sm focus:bg-white focus:px-4 focus:py-3 focus:font-mono focus:text-xs focus:font-bold focus:uppercase focus:tracking-[0.18em] focus:text-black"
        >
          Skip to content
        </a>
        <SmoothScroll />
        <IntroScreen />
        <Sidebar />
        <div className="relative z-10 pl-14 flex flex-col min-h-screen">
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
