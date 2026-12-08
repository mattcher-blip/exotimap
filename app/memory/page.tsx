import type { Metadata } from "next";
import { FruitMemoryGame } from "@/components/FruitMemoryGame";

export const metadata: Metadata = {
  title: "Fruit Memory",
  description:
    "Botanik-Memory mit echten Fruchtfotos aus dem Kladogramm von exotimap — Klassik und Entdecker-Modus in sechs Sprachen.",
};

export default function MemoryPage() {
  return <FruitMemoryGame />;
}
