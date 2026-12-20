// The four Origins: where each Type's bloodline comes from, before the events
// of the wider VANTHVERSE. Rendered in the Origins section of /universe.
//
// Translated from the author's Turkish source. Keep every plot point; do not
// add events, names or characters. Characters are referred to by their Type.

import type { VanthType } from "@/lib/content/traits";

export type OriginSlug = "human" | "frostbite" | "cyberborn" | "aegis";

export type Origin = {
  type: VanthType;
  slug: OriginSlug;
  title: string;
  realm: string;
  realmDescription: string;
  /** Two sentences, used on the overview cards. */
  summary: string;
  /** Short paragraphs, 2-4 sentences each. */
  story: string[];
  quote?: string;
  /** What comes next. */
  teaser: string;
  /** 3:1 banner (1500x500): character on the left, name and realm panel on the right. */
  image: string;
};

export const ORIGINS: Origin[] = [
  {
    type: "Human",
    slug: "human",
    title: "The Sacred Sentinel",
    realm: "Veyra",
    realmDescription:
      "An ancient human kingdom of royal tradition, strong armies and a long history of war.",
    summary:
      "Veyra's most elite commander went north to reseal an ancient pass. He sent his soldiers home, went in alone, and never came back.",
    story: [
      "In the north of Veyra lies an old pass. Thousands of years ago it was sealed to stop an ancient army that threatened every kingdom.",
      "Human is one of Veyra's finest warriors. A commander known for his honor, and for his loyalty to his soldiers.",
      "Centuries later, the seal begins to weaken. Human leads the unit sent north. Beyond the pass he finds the statue of an ancient warrior. It bears his own face.",
      "Then he learns the truth. The soldiers who fought to hold this pass thousands of years ago never died. They are still there, waiting for their final order.",
      "There is only one way to seal the pass again: a mechanism that must be started from the inside. Human sends his soldiers back. He goes in alone.",
      "When the mechanism turns, the ancient warriors wake. Every one of them kneels before him. Their old commander holds out his sword and speaks a single sentence: \"Take the watch.\"",
      "The pass closes. Human never returns.",
      "Years pass. Kings change. Wars are forgotten. But in the north of Veyra, they say a warrior still stands watch. He does not age. He does not sleep. He does not leave his post.",
    ],
    quote: "Take the watch.",
    teaser:
      "The pass will be found, and Human with it: still standing like a statue, sword in hand. The work will begin to restart the mechanism, so the pass never closes again.",
    image: "/images/origins/human.webp",
  },
  {
    type: "Frostbite",
    slug: "frostbite",
    title: "The Last Winter",
    realm: "Nivara",
    realmDescription:
      "A kingdom of endless winter, glaciers, snowbound mountains and ancient ice structures.",
    summary:
      "Shunned for a power that turns everything cold, Frostbite released it all to save his sister's memory. The catastrophe ended, and all of Nivara froze.",
    story: [
      "Nivara is an old kingdom built among the glaciers, where winter never ends. Here, ice is more than nature. It is the keeper of the past, and of the lives that were lost.",
      "The people of Nivara entrust the memories of their dead to sacred structures made of ice. They believe those memories will live forever.",
      "Frostbite was born different. Blue skin. A strange power that lowers the temperature around him. From an early age, the people who feared it pushed him away.",
      "His little sister never saw him as different. To her, his bond with the ice was not a curse. It was a gift like no other.",
      "They grew up together and built a small world of their own in Nivara's snowy streets. She was his greatest joy, and the only family he had.",
      "Years later, an ancient seal deep beneath Nivara breaks. A mysterious force that slept under the glaciers is set free. One by one, it begins to erase people's memories, cutting them off from the ones they love and from their past.",
      "Frostbite sees his sister starting to forget. He tries everything to save her, but he cannot stop the ancient force from spreading.",
      "In the end he learns that only one thing can stop it: his own ice. He knows that at full strength he cannot control it. It will not freeze only the enemy. It will freeze all of Nivara.",
      "But he cannot let his sister forget him. He cannot let everything they lived through be erased. In desperation, he releases all of his power.",
      "Glaciers climb over the mountains. Rivers freeze. Cities vanish under the snow. Nivara's sacred relics, its ancient temples, every symbol of the kingdom is lost beneath the ice.",
      "The catastrophe is stopped. The price is everything. Everyone who lived in Nivara is frozen. His sister too. The whole kingdom is trapped in an endless winter.",
      "The years pass in silence. Frostbite is the only one left. He could go to other kingdoms, learn to control his power, build a new life. He refuses.",
      "He cannot leave the frozen cities, his family, his sister, the memories they made. Every day he walks a kingdom that has become a tomb of ice. He stops at the place where his sister froze. He waits.",
      "He believes that one day he can bring it all back. Because to him, the past is not something you leave behind.",
    ],
    teaser:
      "He will find a power that can bring everything back. He will revive his sister, and together they will rule a kingdom where fire and ice exist side by side.",
    image: "/images/origins/frostbite.webp",
  },
  {
    type: "Cyberborn",
    slug: "cyberborn",
    title: "The Second Life",
    realm: "Novaris",
    realmDescription:
      "A technologically advanced state of science, engineering, artificial intelligence and advanced mechanics.",
    summary:
      "An engineer of Novaris lost his body in an accident and saved his mind with his own technology. Novaris wanted a weapon; he chose a second life.",
    story: [
      "Novaris is an advanced nation where science and technology rule every part of human life. To defeat disease, slow aging and pass the limits of the body, its people have begun to merge with machines.",
      "Cyberborn lived in this age while he was still human: an engineer and a researcher. His fascination with mechanical systems carried him to one of Novaris's most important science centers.",
      "There he joined a secret project: transferring human consciousness into a mechanical body.",
      "During the experiments, a terrible accident left his body beyond use. The only way to save his mind was to use his own technology on himself. At the cost of his human body, he moved his consciousness into an experimental mechanical system.",
      "When he woke, he was no longer human. He was something new: a being that kept a human face and human movements, inside a body that was entirely machine.",
      "At first he tried to return to his old life. He imitated eating, sleeping, breathing. In time he realized none of it was needed anymore. Still, he carried every feeling, memory and thought he had as a human.",
      "Novaris's rulers saw him as a great technological triumph and wanted to use his new body in military projects. Cyberborn did not see himself as a weapon. He saw a person who had been given a second life.",
      "He kept improving his body. He studied the border between humans and machines, and in time became one of the most advanced mechanical beings in Novaris.",
      "Along the way he discovered an important truth. A human mind can be moved into a machine. But not every machine can be given a mind.",
      "This discovery will one day change the fate of Aegis, and of Novaris's abandoned machines.",
    ],
    quote:
      "When I was human, I had a life. When I became a machine, I got the chance to choose my own.",
    teaser:
      "Cyberborn will settle in The Void, the land of the Aegis. Together they will begin technological wars against Novaris, the power that reduced their worth to nothing.",
    image: "/images/origins/cyberborn.webp",
  },
  {
    type: "Aegis",
    slug: "aegis",
    title: "The Forgotten Kingdom",
    realm: "The Void",
    realmDescription:
      "A remote, abandoned region with no human settlements, where discarded robots gathered and, in time, built an independent kingdom of their own.",
    summary:
      "A guardian robot sent to control Novaris's discarded machines chose to defend them instead. When Novaris came to clear The Void, he fought for something beyond himself.",
    story: [
      "As Novaris advanced, it built thousands of robots. When newer models arrived, the old ones were declared useless.",
      "Old production lines, broken machines and AI systems no one needed anymore were sent to a vast waste zone outside the country's borders. On the maps of Novaris, it is marked only as The Void.",
      "No people live there. No networks reach it. No government cares about it. In that place, the abandoned machines slowly began to build systems of their own. Some survived by swapping their parts. Some learned to build new machines.",
      "Aegis was one of the first-generation autonomous guardian robots sent to The Void. His task was to keep the discarded machines under control and keep the waste zone secure.",
      "Over time he noticed the robots around him beginning to act on their own. They made shared decisions. They formed a simple society.",
      "The other machines rebuilt themselves. Aegis did not. Instead, he used his old protection protocols to defend this community.",
      "The Void became an independent settlement where abandoned machines lived together. Aegis kept order among its many different models, and in the end they accepted him as their leader.",
      "The machines gave themselves new names, new roles, new rules. None of them had to serve Novaris anymore.",
      "Then one day Novaris sent an expedition to reclaim its old technology and clear The Void for good. Aegis would not let machines like him be taken apart again. He rose to defend his community, and for the first time, he fought for something beyond himself.",
      "In Novaris's old records, a truth came to light: Aegis's core defense systems were derived from technology Cyberborn had developed.",
      "So the two stories meet, two outcomes of the same past. One lost his humanity and built a new life. The other was never human, and built a kingdom of his own.",
    ],
    teaser:
      "With Cyberborn joining The Void, Aegis will grow the power of the abandoned machines, and turn his kingdom into an independent technological civilization.",
    image: "/images/origins/aegis.webp",
  },
];

export const ORIGIN_CONNECTIONS: string[] = [
  "Cyberborn's technology is the origin of Aegis's defense systems.",
  "Novaris is the antagonist power for both Cyberborn and Aegis.",
  "Both the Human and Frostbite stories begin with an ancient seal that breaks.",
];

export function getOrigins(): Origin[] {
  return ORIGINS;
}

export function getOrigin(slug: string): Origin | undefined {
  return ORIGINS.find((o) => o.slug === slug);
}

export function getOriginByType(type: VanthType): Origin | undefined {
  return ORIGINS.find((o) => o.type === type);
}

/** Previous and next Origin, wrapping around the four. */
export function getAdjacentOrigins(slug: string): { prev: Origin; next: Origin } | null {
  const i = ORIGINS.findIndex((o) => o.slug === slug);
  if (i === -1) return null;
  const n = ORIGINS.length;
  return { prev: ORIGINS[(i - 1 + n) % n], next: ORIGINS[(i + 1) % n] };
}
