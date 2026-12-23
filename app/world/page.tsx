import { pageMetadata } from "@/lib/seo";
import { WorldExperience } from "@/components/world/WorldExperience";

export const metadata = pageMetadata({
  title: "World Map",
  description:
    "Explore the World of Vanth: Nivara, Veyra, The Void and Novaris, on an interactive 3D map.",
  path: "/world",
});

export default function WorldPage() {
  return <WorldExperience />;
}
