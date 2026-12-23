import type { Metadata } from "next";
import { Button, ButtonArrow } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <PageHero
      eyebrow="404"
      title="Nothing left here"
      lead="This page does not exist or has moved. If someone sent you this link for a mint, do not trust it: the only real links are on Official Links."
      art="/images/regions/the-void.webp"
    >
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button href="/">
          Go to homepage <ButtonArrow />
        </Button>
        <Button href="/social" variant="secondary">
          Official Links
        </Button>
      </div>
    </PageHero>
  );
}
