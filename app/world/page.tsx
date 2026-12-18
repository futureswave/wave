import type { Metadata } from "next";
import { WorldExperience } from "@/components/world/WorldExperience";

export const metadata: Metadata = {
  title: "World",
  description: "Explore the World of Vanth: Nivara, Veyra, The Void and Novaris, on an interactive 3D map.",
  alternates: { canonical: "/world" },
};

export default function WorldPage() {
  return <WorldExperience />;
}
