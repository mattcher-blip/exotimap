import type { Metadata } from "next";
import { SpotterDiscoverView } from "@/components/SpotterDiscoverView";

export const metadata: Metadata = {
  title: "Spotter-Entdecker",
  description: "Kuratierte Regionen, Lebensräume und Pflanzen-Highlights mit Verweis ins Kladogramm, ins Lexikon und zu FloraSpotter. Ohne Datenbank.",
};

export default function SpotterEntdeckerPage() {
  return <SpotterDiscoverView />;
}
