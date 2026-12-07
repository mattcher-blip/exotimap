import type { Metadata } from "next";
import { GardenCheckView } from "@/components/GardenCheckView";

export const metadata: Metadata = {
  title: "Klima & Garten-Check",
  description: "Kuratierte Orientierung zu Frost, Standort und Kultur für Garten, Wintergarten, Gewächshaus und Balkon. Ohne Datenbank.",
};

export default function GartenCheckPage() {
  return <GardenCheckView />;
}
