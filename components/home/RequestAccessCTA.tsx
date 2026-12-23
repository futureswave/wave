import Image from "next/image";
import { SOCIAL_LINKS } from "@/lib/config/links";
import { Button, ButtonArrow } from "@/components/ui/Button";

/** PRD 7.09 — the funnel into the access flow. */
export function RequestAccessCTA() {
  return (
    <section className="relative py-32 border-t border-white/5 overflow-hidden">
      <div className="absolute inset-0 z-0" aria-hidden>
        <Image
          src="/images/optimized/background3.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-[#0a0a0a]/70 to-[#0a0a0a]" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs font-mono tracking-[0.3em] uppercase text-white/70 mb-4">
          Remember who you were
        </p>
        <h2 className="text-4xl sm:text-6xl font-bold text-white uppercase tracking-display leading-[1.02]">
          Request access to
          <br />
          the Vanthverse
        </h2>
        <p className="text-white/75 text-lg mt-5">
          Join the early Collective with an Access Code. No wallet connection, no payment. No code yet? They are shared on our Discord and X.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row justify-center gap-3">
          <Button href="/whitelist">
            Request Access <ButtonArrow />
          </Button>
          <Button href={SOCIAL_LINKS.discord.url} external variant="secondary">
            Join the Discord
          </Button>
        </div>
      </div>
    </section>
  );
}
