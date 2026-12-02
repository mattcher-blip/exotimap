import type { Metadata } from "next";
import { HomeView } from "@/components/HomeView";

export const metadata: Metadata = {
  description:
    "Botanischer Stammbaum: Kladogramm, Lexikon der Botanik und der Weg zum Schwesterprojekt FloraSpotter.",
};

export default function HomePage() {
  return <HomeView />;
}
