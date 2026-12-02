import type { Metadata } from "next";
import { CladogramExplorer } from "@/components/CladogramExplorer";

export const metadata: Metadata = {
  title: "Kladogramm",
  description:
    "Interaktives Beispielkladogramm von den Landpflanzen bis zur Familie der Myrtengewächse (Myrtaceae). Verschieben, zoomen und Knoten nachlesen.",
};

export default function KladogrammPage() {
  return <CladogramExplorer />;
}
