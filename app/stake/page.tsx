import Image from "next/image";
import { Shield, Wallet, Grid3x3, TrendingUp, Gift, AlertTriangle } from "lucide-react";
import { ScamWarningBanner } from "@/components/ui/ScamWarningBanner";
import { ComingSoonBadge, TBABadge } from "@/components/ui/TBABadge";
import { Button, ButtonArrow } from "@/components/ui/Button";
import { SOCIAL_LINKS } from "@/lib/config/links";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Stake",
  description:
    "How VANTH staking will work. It is not live yet: the contract address will only ever be published on this website.",
  path: "/stake",
});

const STAKING_STEPS = [
  { icon: Wallet, label: "Connect", description: "Connect your Phantom wallet" },
  { icon: Grid3x3, label: "Select NFTs", description: "Choose which VANTH you want to stake" },
  { icon: TrendingUp, label: "Stake", description: "Stake your selected NFTs to start earning VNTH. Each Vanth begins to regain its memory" },
  { icon: TrendingUp, label: "Track", description: "Monitor your rewards in real time. Unbroken staking leads to Remembrance" },
  { icon: Gift, label: "Claim VNTH", description: "Claim your earned VNTH tokens whenever you want" },
];

export default function StakePage() {
  return (
    <div className="relative">
      <div
        className="pointer-events-none fixed top-0 right-0 bottom-0 left-0 md:left-14 z-0"
        aria-hidden
      >
        <Image
          src="/images/optimized/background.webp"
          alt=""
          fill
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#0a0a0a]/90" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-2 mb-4">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-wide text-white">Stake</h1>
          <ComingSoonBadge />
        </div>
        <p className="text-white/60 leading-relaxed">
          Stake your VANTH NFTs to earn VNTH tokens. While staked, your Vanth connects to the network and slowly remembers who it was. The staking system is currently in development.
        </p>
      </div>

      {/* Status banner */}
      <div className="bg-white/5 border border-white/10 rounded-sm p-5 mb-8 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-white/60 shrink-0 mt-0.5" />
        <div>
          <p className="text-white/60 font-semibold text-sm mb-1 font-mono">Staking is not live yet</p>
          <p className="text-white/60 text-sm">
            Contract address and launch date are <TBABadge className="inline-flex mx-1" />. Only trust the contract address published on this website when staking goes live.
          </p>
        </div>
      </div>

      {/* How it will work */}
      <div className="bg-[#111111] border border-white/5 rounded-sm p-6 mb-8">
        <h2 className="text-sm font-mono text-white/55 uppercase tracking-wider mb-6">How Staking Will Work</h2>
        <div className="space-y-4">
          {STAKING_STEPS.map((step, i) => (
            <div key={step.label} className="flex items-start gap-4">
              <div className="flex items-center justify-center w-8 h-8 rounded-sm bg-white/5 border border-white/10 text-white/60 font-bold text-xs shrink-0 font-mono">
                {i + 1}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <step.icon className="w-3.5 h-3.5 text-white/55" />
                  <span className="text-white/80 font-semibold text-sm">{step.label}</span>
                </div>
                <p className="text-white/55 text-xs mt-0.5">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* The useful next step while staking is closed. */}
      <div className="bg-[#111111] border border-white/10 rounded-sm p-6 mb-8">
        <h2 className="text-xl font-bold text-white mb-2">Staking starts with a VANTH</h2>
        <p className="text-white/70 text-sm leading-relaxed mb-5">
          There is nothing to connect or sign here yet. Request access to join the early Collective,
          and follow the Discord for the staking announcement.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button href="/whitelist">
            Request Access <ButtonArrow />
          </Button>
          <Button href={SOCIAL_LINKS.discord.url} external variant="secondary">
            Join the Discord
          </Button>
        </div>
      </div>

      {/* Security block */}
      <div className="mb-8">
        <ScamWarningBanner />
      </div>

      <div className="bg-white/3 border border-white/8 rounded-sm p-5 text-center">
        <Shield className="w-5 h-5 text-white/55 mx-auto mb-2" />
        <p className="text-white/60 text-sm">
          <span className="text-white/70 font-semibold">Only trust the contract address published on this website.</span>{" "}
          We will never announce a staking contract address through DMs. Always verify here first.
        </p>
      </div>
      </div>
    </div>
  );
}
