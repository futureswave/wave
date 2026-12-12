// World-building content for the /universe page and the homepage portal section.

import type { VanthType } from "@/lib/content/traits";

/**
 * Legacy shape used by components/universe/DistrictMap.tsx. The current canon
 * has no districts and the map is not rendered; the type stays so the
 * component can return later.
 */
export type District = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  /** Hotspot position on the district map, in percent of the viewBox. */
  coords: { x: number; y: number };
};

export type FactionEntry = {
  slug: string;
  name: string;
  /** The body Type that decides membership. */
  type: VanthType;
  creed: string;
  description: string;
  /** Identity colour, as copy. */
  color: string;
};

export type MechanicEntry = {
  /** What the mechanic is called outside the story. */
  mechanic: string;
  /** Its name inside the Vanthverse. */
  name: string;
  meaning: string;
};

export type RarityTier = {
  range: string;
  tier: string;
  meaning: string;
};

export const ORIGIN = {
  title: "The Origin",
  lead: "We were uploaded. We were left behind. We remember.",
  body: [
    "Humanity gave its memory to a single network and called it the Vanthverse. Every thought, every face, every name. Above the vertical cities the network hummed. Beneath them, the forgotten layers kept quiet.",
    "Then came the Severance. One night the network went dark. Millions of minds were still inside, too far from their bodies to return.",
    "Some of them refused to fade. They built new bodies from whatever the city left behind. They are the VANTH.",
    "No Vanth remembers who it was. Not fully. Memory returns in fragments, a flicker at a time. Its power is not in the body; it is in the Aura it carried out. It can still reach the network. It no longer belongs to it.",
    "Who caused the Severance? Nobody is saying. Not yet.",
  ],
  image: "/images/optimized/background2.webp",
};

export const FACTIONS: FactionEntry[] = [
  {
    slug: "echo",
    name: "Echo",
    type: "Human",
    creed: "What was lost can be found.",
    description:
      "Still human, still searching. Echo collects every fragment of memory it can find and pieces the night of the Severance back together. Someone knows what happened. Echo intends to find them.",
    color: "Amber",
  },
  {
    slug: "rift",
    name: "Rift",
    type: "Aegis",
    creed: "Burn the cage before they rebuild it.",
    description:
      "Armoured, loud, first through the door. Rift believes the network must not be repaired but destroyed. They stand on the front line against the Council, and they do not step back.",
    color: "Red / steel",
  },
  {
    slug: "shroud",
    name: "Shroud",
    type: "Frostbite",
    creed: "Leave no trace. Leave no name.",
    description:
      "Cold, silent, everywhere and nowhere. Shroud runs a hidden network of its own, one the Council has never mapped. They move first and speak last.",
    color: "Ice blue",
  },
  {
    slug: "halo",
    name: "Halo",
    type: "Cyberborn",
    creed: "We are what the network was becoming.",
    description:
      "Halo does not want to escape the network. It wants to merge with it. Born inside the code, they see themselves as a new species, and they light the way for whoever follows.",
    color: "Neon violet / gold",
  },
];

export const COLLECTIVE = {
  title: "The Collective",
  lead: "Four answers. One enemy.",
  body: [
    "The Council has no face. It speaks only in system messages and symbols. It wants to rebuild the network and put every mind back where it was: in the cage.",
    "Echo, Rift, Shroud and Halo agree on almost nothing. They agree on that. Together they are the Collective.",
    "Every holder is part of it. Inside the Collective, status is earned: OG, Cult Member, Ambassador.",
  ],
};

export const MECHANICS: MechanicEntry[] = [
  {
    mechanic: "Burn",
    name: "Ascension",
    meaning: "Several Vanth minds merge and give birth to a stronger identity.",
  },
  {
    mechanic: "1/1 Legends",
    name: "The Awakened",
    meaning: "Born from Ascension. They remember life before the Severance.",
  },
  {
    mechanic: "Trait combining",
    name: "Fusion",
    meaning: "Chosen traits merge into one body, with new colours and effects.",
  },
  {
    mechanic: "Custom 1/1",
    name: "The Seal",
    meaning: "A holder designs their own Legend, within the collection's style.",
  },
  {
    mechanic: "Stake",
    name: "Sync",
    meaning: "The Vanth connects to the network and slowly regains its memory.",
  },
  {
    mechanic: "Evolution",
    name: "Remembrance",
    meaning: "After unbroken Sync, new effects, colours or weapons unlock.",
  },
  {
    mechanic: "Floor reward pool",
    name: "Recovery",
    meaning: "Those who claim lost Vanth from the floor are rewarded.",
  },
  {
    mechanic: "Quests & XP",
    name: "Signal",
    meaning: "The signal holders spread. The strength of the Collective.",
  },
  {
    mechanic: "OG, Cult Member, Ambassador",
    name: "Ranks",
    meaning: "Status inside the Collective.",
  },
];

export const RARITY_TIERS: RarityTier[] = [
  { range: "1/1", tier: "Legend", meaning: "Remembers its full identity from before the Severance." },
  { range: "1–100", tier: "Phantom", meaning: "Kept most of its memory." },
  { range: "100–250", tier: "Signal", meaning: "Carries clear signals from its past." },
  { range: "250–750", tier: "Fragment", meaning: "Its memories are scattered." },
  { range: "750+", tier: "Static", meaning: "Newly awakened. Memory still blank." },
];

/** Identity colour per faction name, as CSS values (tokens in app/globals.css). */
export const FACTION_ACCENT: Record<string, string> = {
  Echo: "var(--color-echo)",
  Rift: "var(--color-rift)",
  Shroud: "var(--color-shroud)",
  Halo: "linear-gradient(90deg, var(--color-halo), var(--color-halo-gold))",
};
