import type { Metadata } from "next";
import { FruitMemoryGame } from "@/components/FruitMemoryGame";

const title = "Fruit Memory";
const description =
  "Fruit Memory & Botanik-Spiel: klassisches Frucht-Memory plus Fortgeschrittenen-Modus mit Verwandtschafts-Duell und Mini-Kladogramm — in sechs Sprachen.";
const ogImage = "/api/og?type=memory&lang=de";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    url: "https://www.exotimap.com/memory",
    siteName: "exotimap",
    type: "website",
    images: [{ url: ogImage, width: 1200, height: 630, alt: "Fruit Memory — exotimap" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImage],
  },
};

export default function MemoryPage() {
  return <FruitMemoryGame />;
}
