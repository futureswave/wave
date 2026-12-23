import { pageMetadata } from "@/lib/seo";
import { LeaderboardView } from "@/components/verse/LeaderboardView";

export const metadata = pageMetadata({
  title: "Verse Leaderboard",
  description:
    "Season rankings of the VANTH Verse. Complete quests, earn XP and claim your place in the registry.",
  path: "/verse",
});

export default function VersePage() {
  return <LeaderboardView />;
}
