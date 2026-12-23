import { pageMetadata } from "@/lib/seo";
import { QuestBoard } from "@/components/verse/QuestBoard";

export const metadata = pageMetadata({
  title: "Quests · Verse",
  description:
    "Daily missions, lore quizzes and community quests. Every quest spreads your Signal: earn XP and climb the VANTH Verse leaderboard.",
  path: "/verse/quests",
});

export default function QuestsPage() {
  return <QuestBoard />;
}
