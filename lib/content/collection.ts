// The First Generation — character data for the VANTH collection.
//
// This is the single source of truth for both the homepage preview and the
// /collection pages. It is deliberately a plain array of a well-defined type:
// when the full artwork + trait set arrives, swap the CHARACTERS constant for a
// JSON import (or a CMS fetch) without touching any component.

import type { VanthType } from "@/lib/content/traits";

/** One faction per body Type: Echo (Human), Rift (Aegis), Shroud (Frostbite), Halo (Cyberborn). */
export type Faction = "Echo" | "Rift" | "Shroud" | "Halo";

export type CharacterClass = "Genesis" | "Drifter";

/** Memory tiers, from 1/1 Legend down to the newly awakened Static. */
export type Rarity = "Legend" | "Phantom" | "Signal" | "Fragment" | "Static";

export type Trait = {
  label: string;
  value: string;
};

export type VanthCharacter = {
  /** URL slug — /collection/[id] */
  id: string;
  /** Display number, e.g. "#021" */
  num: string;
  name: string;
  image: string;
  /** The body the mind now lives in; decides the faction. */
  type: VanthType;
  class: CharacterClass;
  faction: Faction;
  status: string;
  rarity: Rarity;
  lore: string;
  traits: Trait[];
};

const CHARACTERS: VanthCharacter[] = [
  {
    id: "001",
    num: "#001",
    name: "Unknown",
    image: "/images/gallery/1.jpg",
    type: "Aegis",
    class: "Genesis",
    faction: "Rift",
    status: "Genesis",
    rarity: "Legend",
    lore: "Remembers everything. Its name, its face, the last thing it saw before the Severance. It has never said any of it aloud. It woke angry, and it has stayed that way.",
    traits: [
      { label: "Woke in", value: "The upper towers" },
      { label: "Memory", value: "Complete" },
      { label: "Aura", value: "Inferno" },
      { label: "Eyes", value: "Implanted" },
    ],
  },
  {
    id: "002",
    num: "#002",
    name: "Unknown",
    image: "/images/gallery/2.jpg",
    type: "Cyberborn",
    class: "Genesis",
    faction: "Halo",
    status: "Genesis",
    rarity: "Phantom",
    lore: "Built its body from the network itself. It does not call the Severance a disaster. It calls it a birth. The others are not sure it is wrong.",
    traits: [
      { label: "Woke in", value: "A dead relay" },
      { label: "Memory", value: "Mostly intact" },
      { label: "Aura", value: "Phantom Nexus" },
      { label: "Eyes", value: "Implanted" },
    ],
  },
  {
    id: "003",
    num: "#003",
    name: "Unknown",
    image: "/images/gallery/3.jpg",
    type: "Human",
    class: "Genesis",
    faction: "Echo",
    status: "Genesis",
    rarity: "Signal",
    lore: "Keeps a notebook of every fragment that comes back. A street. A song. A face it almost knows. Somewhere in those pages is the night of the Severance.",
    traits: [
      { label: "Woke in", value: "The lower layers" },
      { label: "Memory", value: "Clear signals" },
      { label: "Aura", value: "Sakura Bloom" },
      { label: "Eyes", value: "Natural" },
    ],
  },
  {
    id: "004",
    num: "#004",
    name: "Unknown",
    image: "/images/gallery/4.jpg",
    type: "Frostbite",
    class: "Drifter",
    faction: "Shroud",
    status: "Genesis",
    rarity: "Fragment",
    lore: "Moves through the city without leaving a trace the Council can read. Remembers pieces of a life it cannot put in order. Prefers it that way.",
    traits: [
      { label: "Woke in", value: "A frozen sublevel" },
      { label: "Memory", value: "Scattered" },
      { label: "Aura", value: "Glacial Shard" },
      { label: "Eyes", value: "Implanted" },
    ],
  },
  {
    id: "005",
    num: "#005",
    name: "Unknown",
    image: "/images/gallery/5.jpg",
    type: "Aegis",
    class: "Genesis",
    faction: "Rift",
    status: "Genesis",
    rarity: "Phantom",
    lore: "Wears its armour like a promise. The cage will not be rebuilt while it still stands. It does not remember why it hates the Council. It does not need to.",
    traits: [
      { label: "Woke in", value: "A collapsed transit line" },
      { label: "Memory", value: "Mostly intact" },
      { label: "Aura", value: "Bloodreign" },
      { label: "Eyes", value: "Implanted" },
    ],
  },
  {
    id: "006",
    num: "#006",
    name: "Unknown",
    image: "/images/gallery/6.jpg",
    type: "Cyberborn",
    class: "Genesis",
    faction: "Halo",
    status: "Genesis",
    rarity: "Signal",
    lore: "Hears the network the way others hear rain. Every time it Syncs, it comes back a little more certain of something it cannot explain.",
    traits: [
      { label: "Woke in", value: "A server stack" },
      { label: "Memory", value: "Clear signals" },
      { label: "Aura", value: "Thunderstrike" },
      { label: "Eyes", value: "Implanted" },
    ],
  },
  {
    id: "007",
    num: "#007",
    name: "Unknown",
    image: "/images/gallery/7.jpg",
    type: "Frostbite",
    class: "Drifter",
    faction: "Shroud",
    status: "Genesis",
    rarity: "Static",
    lore: "Newly awake. No name, no past, no record. The Council has no file on it. The Collective does.",
    traits: [
      { label: "Woke in", value: "An unmapped layer" },
      { label: "Memory", value: "Blank" },
      { label: "Aura", value: "Raven Swarm" },
      { label: "Eyes", value: "Natural" },
    ],
  },
  {
    id: "008",
    num: "#008",
    name: "Unknown",
    image: "/images/gallery/8.jpg",
    type: "Human",
    class: "Genesis",
    faction: "Echo",
    status: "Genesis",
    rarity: "Fragment",
    lore: "Still looks human enough to pass. Walks the neon streets asking the same question to anyone who will listen: where were you that night?",
    traits: [
      { label: "Woke in", value: "A night market" },
      { label: "Memory", value: "Scattered" },
      { label: "Aura", value: "Abyssal Tide" },
      { label: "Eyes", value: "Natural" },
    ],
  },
  {
    id: "009",
    num: "#009",
    name: "Unknown",
    image: "/images/gallery/9.jpg",
    type: "Cyberborn",
    class: "Genesis",
    faction: "Halo",
    status: "Genesis",
    rarity: "Phantom",
    lore: "Stands at the edge of the network and looks in. Says the light on the other side is not the Council's. Holds a key nobody has asked about.",
    traits: [
      { label: "Woke in", value: "A signal tower" },
      { label: "Memory", value: "Mostly intact" },
      { label: "Aura", value: "Dragon Coil" },
      { label: "Eyes", value: "Implanted" },
    ],
  },
  {
    id: "010",
    num: "#010",
    name: "Unknown",
    image: "/images/gallery/10.jpg",
    type: "Human",
    class: "Genesis",
    faction: "Echo",
    status: "Genesis",
    rarity: "Legend",
    lore: "Remembers its whole life before the Severance, down to the last minute. It knows something about that night. It has decided not to say what. Yet.",
    traits: [
      { label: "Woke in", value: "Somewhere it will not name" },
      { label: "Memory", value: "Complete" },
      { label: "Aura", value: "Phantom Nexus" },
      { label: "Eyes", value: "Natural" },
    ],
  },
];

export function getCharacters(): VanthCharacter[] {
  return CHARACTERS;
}

export function getCharacter(id: string): VanthCharacter | undefined {
  return CHARACTERS.find((c) => c.id === id);
}

/** First N characters, for the homepage preview grid. */
export function getFeaturedCharacters(count = 6): VanthCharacter[] {
  return CHARACTERS.slice(0, count);
}

export const FACTIONS: Faction[] = ["Echo", "Rift", "Shroud", "Halo"];
export const RARITIES: Rarity[] = ["Legend", "Phantom", "Signal", "Fragment", "Static"];
