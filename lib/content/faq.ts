// Single source of truth for FAQ content.
// Consumed by app/faq/page.tsx (full list) and components/home/SecurityFAQ.tsx
// (the `featured` subset).

export type FAQEntry = {
  q: string;
  a: string;
  /** Shown in the homepage preview accordion. */
  featured?: boolean;
};

const FAQS: FAQEntry[] = [
  {
    q: "What is VANTH?",
    a: "VANTH is a collection of characters — anime art and cyberpunk culture rendered as digital identities. Each one is a mind that escaped a collapsed network and built itself a new body. Owning one is not just holding an asset; it is your place inside an expanding universe.",
    featured: true,
  },
  {
    q: "What is the VANTHVERSE?",
    a: "The VANTHVERSE is the network humanity uploaded its memory into, and the world the collection lives in. When it collapsed in the Severance, the VANTH woke in new bodies. They come from four Origins (Human, Frostbite, Cyberborn, Aegis), each with its own realm. It expands as the Collective grows.",
    featured: true,
  },
  {
    q: "What is Request Access?",
    a: "Request Access is how you join the early Collective. With an Access Code, you submit your X and Discord identity (and wallet address for the allowlist) and your request is logged for review. It is not a mint, and it never requires connecting your wallet.",
    featured: true,
  },
  {
    q: "Which blockchain is VANTH on?",
    a: "VANTH is built on Solana.",
  },
  {
    q: "What is the supply?",
    a: "Supply is TBA. It will be announced on official channels and updated on this website.",
  },
  {
    q: "When is the mint?",
    a: "Not yet announced. The mint date is TBA. Follow our official X and Discord for announcements. We will never announce a mint date via DM.",
  },
  {
    q: "Where do I mint?",
    a: "The mint venue is TBA. It will be announced on this website and our official channels before launch. Never mint from any other source or website. Always verify the contract address published on this website before interacting.",
    featured: true,
  },
  {
    q: "How can I join?",
    a: "Get an Access Code from our official X or Discord, then open the Request Access page on this site. Enter the code and fill in your Solana wallet address (Phantom), X username, and Discord username. No wallet connection required — just the address.",
  },
  {
    q: "Do I need to connect my wallet to request access?",
    a: "No. The form only requires your Solana wallet address as a text input. You do not need to connect your wallet to any site to join.",
  },
  {
    q: "Will there be holder benefits?",
    a: "Yes. Holders form The Collective: early announcements, exclusive previews, community discussions, access opportunities, and future experiences. Staking toward the VNTH token is planned — mechanics are TBA and we will not overpromise on financial returns.",
  },
  {
    q: "Is staking live?",
    a: "Not yet. Staking is coming in a later phase. The staking contract address and VNTH token mechanics are TBA. Only trust the contract address published on this website.",
    featured: true,
  },
  {
    q: "What is VNTH?",
    a: "VNTH is a future utility token that VANTH holders will earn through staking. Full token mechanics and utility details are TBA.",
  },
  {
    q: "Where are the official links?",
    a: "Every verified link lives on this website — see the Security section on the homepage and the Official Links page. Nothing outside those URLs is official, regardless of how convincing it looks.",
  },
  {
    q: "How can I avoid scams?",
    a: "Only use links from this website. We will never DM you first on any platform. VANTH will never ask for your seed phrase. Never connect your wallet to a site that is not listed here.",
    featured: true,
  },
  {
    q: "What wallets are supported?",
    a: "Phantom is the recommended wallet for VANTH. You can use it to sign in to the Verse leaderboard today, and it will be supported for staking when that opens.",
  },
  {
    q: "Will there be royalties?",
    a: "Royalty structure is TBA. Details will be published before the collection launches.",
  },
  {
    q: "Is the team public?",
    a: "Yes. The VANTH team includes a CEO, CTO, Designer, and Developer. Talk to us in the official Discord.",
  },
  {
    q: "Where will updates be posted?",
    a: "All updates are posted on our official X account and Discord server — and reflected on this website. See the Official Links page for verified URLs.",
  },
  {
    q: "Can the vision change?",
    a: "Yes, transparently. The vision may evolve as the project develops. Any changes will be announced on official X and Discord before being updated here.",
  },
];

/** Answers that change once the mint details are announced in /admin/settings. */
export function getFaqs(mint: {
  mintDate: string | null;
  supply: string | null;
  mintVenue: string | null;
  mintUrl: string | null;
}): FAQEntry[] {
  const announced: Record<string, string | null> = {
    "What is the supply?": mint.supply && `The supply is ${mint.supply}.`,
    "When is the mint?":
      mint.mintDate &&
      `The mint opens on ${new Date(mint.mintDate).toLocaleString("en", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" })} UTC. The countdown on the homepage shows it in your own time zone. We will never announce a different date via DM.`,
    "Where do I mint?":
      (mint.mintVenue || mint.mintUrl) &&
      `Only${mint.mintVenue ? ` on ${mint.mintVenue}, and only` : ""} through the mint link on this website's Official Links page. Never mint from any other source.`,
  };
  return FAQS.map((f) => ({ ...f, a: announced[f.q] || f.a }));
}
