// The regions of the World of Vanth, read by the /world map (3D scene, 2D
// fallback and the region panel). Adding a region = adding one entry here.
//
// `position` is in map UV: top-left of the painting is (0, 0), bottom-right is
// (1, 1). The centroids below come from `npm run build:map`, which prints them.
// `maskIndex` ties the entry to its area in public/map/region-mask.png (the
// hover highlight); a new region that is not in that mask can leave it out and
// simply gets no area highlight.

export type RegionImage = { src: string; alt: string };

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
};

const PLACEHOLDER =
  "Placeholder lore. The full story of this region is still being written; this text only shows how long passages sit in the panel and scroll.";

export const REGIONS: Region[] = [
  {
    id: "nivara",
    name: "Nivara",
    position: { x: 0.353, y: 0.183 },
    color: "#BFD8FF",
    icon: "/map/icons/nivara.webp",
    tagline: "Where memory freezes before it fades.",
    story: [
      "Nivara is a crown of snow-bound peaks in the northern sea. Placeholder text.",
      PLACEHOLDER,
      PLACEHOLDER,
    ],
    images: [],
    nftLink: "/collection",
    maskIndex: 1,
  },
  {
    id: "veyra",
    name: "Veyra",
    position: { x: 0.749, y: 0.346 },
    color: "#7FD08A",
    icon: "/map/icons/veyra.webp",
    tagline: "The green land split by a single wound.",
    story: [
      "Veyra is a green island torn down its middle by a rift in the mountains. Placeholder text.",
      PLACEHOLDER,
      PLACEHOLDER,
    ],
    images: [],
    nftLink: "/collection",
    maskIndex: 2,
  },
  {
    id: "the-void",
    name: "The Void",
    position: { x: 0.30, y: 0.66 },
    color: "#C9C9D6",
    icon: "/map/icons/the-void.webp",
    tagline: "Silence, craters, and what fell from above.",
    story: [
      "The Void is a grey, cratered expanse on the western half of the great southern island. Placeholder text.",
      PLACEHOLDER,
      PLACEHOLDER,
    ],
    images: [],
    nftLink: "/collection",
    maskIndex: 3,
  },
  {
    id: "novaris",
    name: "Novaris",
    position: { x: 0.68, y: 0.69 },
    color: "#E0A55A",
    icon: "/map/icons/novaris.webp",
    tagline: "Sun-burnt ridges and the forges beneath.",
    story: [
      "Novaris is the scorched, mountainous east of the great southern island. Placeholder text.",
      PLACEHOLDER,
      PLACEHOLDER,
    ],
    images: [],
    nftLink: "/collection",
    maskIndex: 4,
  },
];
