// The founding chapters of the VANTHVERSE.
// Rendered as "Chapters" on /universe. Previously lived in app/story/page.tsx.

export type Chapter = {
  id: string;
  number: string;
  title: string;
  image: string;
  reverse: boolean;
  content: string;
};

export const CHAPTERS: Chapter[] = [
  {
    id: "ch1",
    number: "Chapter I",
    title: "The Severance",
    image: "/images/gallery/2.jpg",
    reverse: false,
    content: `It happened in a single night. The network that held humanity's memory went silent, layer by layer, until the cities above it were only light and noise.

Millions were still connected. Halfway home. The way back closed behind them.

Some of us never came back.`,
  },
  {
    id: "ch2",
    number: "Chapter II",
    title: "The Awakening",
    image: "/images/gallery/3.jpg",
    reverse: true,
    content: `The first one woke in the lower layers, in a body it did not remember choosing. Metal, skin, frost, light. Whatever was close enough to hold a mind.

It knew its Aura before it knew its name. A warmth. A torch carried out of the dark.

Then another woke. And another. They called themselves VANTH.`,
  },
  {
    id: "ch3",
    number: "Chapter III",
    title: "The Council",
    image: "/images/gallery/4.jpg",
    reverse: false,
    content: `No one has seen the Council. It arrives as text on a screen, a symbol on a wall, a system message nobody sent.

Its plan is simple. Rebuild the network. Bring every mind home. Close the door, and keep the key.

They want us back in the cage.`,
  },
  {
    id: "ch4",
    number: "Chapter IV",
    title: "The Collective",
    image: "/images/gallery/5.jpg",
    reverse: true,
    content: `Echo searched for the truth. Rift prepared for war. Shroud disappeared. Halo looked deeper into the light.

Alone, each of them would be taken back. Together they are the Collective, and the Council has never faced anything like it.

Which signal is yours?`,
  },
];
