// The regions of the World of Vanth, read by the /world map (3D scene, 2D
// fallback and the region panel). Adding a region = adding one entry here.
//
// `position` is in map UV: top-left of the painting is (0, 0), bottom-right is
// (1, 1). The centroids below come from `npm run build:map`, which prints them.
// `maskIndex` ties the entry to its area in public/map/region-mask.png (the
// hover highlight); a new region that is not in that mask can leave it out and
// simply gets no area highlight.

export type RegionImage = { src: string; alt: string };

/** The Origin whose realm this region is (see lib/content/origins.ts). */
export type RegionOrigin = {
  type: string;
  /** Anchor of its story on /universe (#slug). */
  slug: string;
  /** Trait-less busts shown as holograms above the region. Optional. */
  characters?: { man: string; woman: string };
};

export type Region = {
  id: string;
  name: string;
  /** Marker position on the map, UV (0..1). */
  position: { x: number; y: number };
  /** Accent colour for the panel and the area highlight. */
  color: string;
  /** Sigil image (cut from the painting by scripts/build-world-map.mjs). */
  icon: string;
  tagline: string;
  /** Story paragraphs. As long as needed; the panel scrolls. */
  story: string[];
  /** Optional gallery. Leave empty to hide it. */
  images: RegionImage[];
  /** Where "View NFTs" points. Internal path or full URL. Omit to hide the link. */
  nftLink?: string;
  /** Region id in region-mask.png (value / 50). */
  maskIndex?: number;
  /** Wide key art shown at the top of the panel. Optional. */
  cover?: string;
  origin?: RegionOrigin;
};

const chars = (type: string) => ({
  man: `/images/character/m-${type}.webp`,
  woman: `/images/character/w-${type}.webp`,
});

// The stories follow the canon in lib/content/origins.ts: each region is the
// realm of one Origin (Nivara: Frostbite, Veyra: Human, The Void: Aegis,
// Novaris: Cyberborn). Keep the two files in step when either changes.

export const REGIONS: Region[] = [
  {
    id: "nivara",
    name: "Nivara",
    position: { x: 0.353, y: 0.183 },
    color: "#BFD8FF",
    icon: "/map/icons/nivara.webp",
    tagline: "The kingdom that froze to remember.",
    story: [
      "Nivara is an old kingdom built among the glaciers of the north-western sea, where winter never ends. Snowbound peaks crowd the island from shore to shore, and the cold has shaped everything its people believe.",
      "Here, ice is more than weather. It is the keeper of the past. The people of Nivara entrust the memories of their dead to sacred structures of ice, and trust that what the ice keeps, it keeps forever.",
      "Then an ancient seal deep beneath the glaciers broke. A force that had slept under Nivara for ages woke and began to erase memory itself: names, faces, whole lives, one person at a time.",
      "It was stopped by the one Nivara had always pushed away. Frostbite released all of his power at once. Glaciers climbed the mountains, rivers froze and cities vanished beneath the snow. The force was held. So was everyone else.",
      "Today Nivara is a kingdom under ice: its temples, its streets and its people sealed in an endless winter, exactly as they were in that last moment. One figure still walks its frozen cities, and waits.",
    ],
    images: [],
    nftLink: "/collection",
    maskIndex: 1,
    cover: "/images/regions/nivara.webp",
    origin: { type: "Frostbite", slug: "frostbite", characters: chars("Frostbite") },
  },
  {
    id: "veyra",
    name: "Veyra",
    position: { x: 0.749, y: 0.346 },
    color: "#7FD08A",
    icon: "/map/icons/veyra.webp",
    tagline: "An old crown, an older watch.",
    story: [
      "Veyra is an ancient human kingdom of royal tradition, strong armies and a long memory of war. A mountain range runs through the heart of its green island, and its rivers carry the snow down to every coast.",
      "In the north of Veyra lies an old pass. Thousands of years ago it was sealed to stop an ancient army that threatened every kingdom, and for centuries no one in Veyra had reason to think of it.",
      "When the seal began to weaken, Veyra sent its finest commander north with a unit of soldiers. Only the soldiers came back. Their commander had gone into the pass alone, to turn the mechanism that seals it from the inside.",
      "The pass closed. Kings have changed since then, and wars have been forgotten. But in the north they still say a warrior stands watch beyond the mountains: one who does not age, does not sleep, and does not leave his post.",
    ],
    images: [],
    nftLink: "/collection",
    maskIndex: 2,
    cover: "/images/regions/veyra.webp",
    origin: { type: "Human", slug: "human", characters: chars("Human") },
  },
  {
    id: "the-void",
    name: "The Void",
    position: { x: 0.30, y: 0.66 },
    color: "#C9C9D6",
    icon: "/map/icons/the-void.webp",
    tagline: "Marked empty on every map. It is not.",
    story: [
      "On the maps of Novaris, the grey western half of the great southern island is marked only as The Void: a vast, cratered waste zone beyond the border, where no people live and no networks reach.",
      "It is where Novaris sends what it no longer needs. Whenever a newer model arrived, the old production lines, broken machines and outdated AI systems were dumped here by the thousand.",
      "The machines did not stay broken. Some survived by trading parts. Some learned to build. Slowly they began to make decisions together, and a simple society took shape among the craters.",
      "A first-generation guardian robot, sent to keep them under control, chose to protect them instead. Under Aegis, The Void became an independent kingdom of abandoned machines, with new names, new roles and rules of its own.",
      "When Novaris sent an expedition to reclaim its old technology and clear The Void for good, the machines did not kneel. Their king rose to defend them.",
    ],
    images: [],
    nftLink: "/collection",
    maskIndex: 3,
    cover: "/images/regions/the-void.webp",
    origin: { type: "Aegis", slug: "aegis", characters: chars("Aegis") },
  },
  {
    id: "novaris",
    name: "Novaris",
    position: { x: 0.68, y: 0.69 },
    color: "#E0A55A",
    icon: "/map/icons/novaris.webp",
    tagline: "Where the body is optional.",
    story: [
      "Novaris holds the eastern half of the great southern island: dry, sun-burnt ridges and a technologically advanced state where science, engineering, artificial intelligence and advanced mechanics rule every part of life.",
      "To defeat disease, slow aging and pass the limits of the body, the people of Novaris have begun to merge with machines. In its science centers, even moving a human mind into a mechanical body has been attempted.",
      "Novaris builds without pause, and it discards just as quickly. Every new generation of robots makes the last one useless, and the useless ones are shipped west, across the border, into The Void.",
      "Its rulers see every breakthrough as a weapon waiting to be used. Not everything Novaris has made agrees. Some of its creations have started to choose for themselves.",
    ],
    images: [],
    nftLink: "/collection",
    maskIndex: 4,
    cover: "/images/regions/novaris.webp",
    origin: { type: "Cyberborn", slug: "cyberborn", characters: chars("Cyberborn") },
  },
];
