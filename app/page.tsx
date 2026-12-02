import type { Metadata } from "next";
import { HomeView } from "@/components/HomeView";

export const metadata: Metadata = {
  description:
    "Verständliche Einführung in Kladen und ein interaktives Kladogramm von den Landpflanzen bis zur Familie der Myrtengewächse (Myrtaceae).",
};

export default function HomePage() {
  return <HomeView />;
}
