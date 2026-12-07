import type { Metadata } from "next";
import { HomeView } from "@/components/HomeView";

export const metadata: Metadata = {
  description:
    "Botanischer Atlas: Kladogramm, Lexikon, Klima- und Garten-Check und Spotter-Entdecker.",
};

export default function HomePage() {
  return <HomeView />;
}
