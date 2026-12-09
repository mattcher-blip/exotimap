import type { Metadata } from "next";
import { FruitMemoryGame } from "@/components/FruitMemoryGame";

export const metadata: Metadata = {
  title: "Fruit Memory",
  description:
    "Fruit Memory & Botanik-Spiel: klassisches Frucht-Memory plus Fortgeschrittenen-Modus mit Verwandtschafts-Duell und Mini-Kladogramm — in sechs Sprachen.",
};

export default function MemoryPage() {
  return <FruitMemoryGame />;
}
