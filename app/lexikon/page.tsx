import type { Metadata } from "next";
import { LexiconView } from "@/components/LexiconView";

export const metadata: Metadata = {
  title: "Lexikon",
  description: "Begriffe zu Kladen, Taxonomie, Veredelung und Pflanzenkunde für das Kladogramm von exotimap.",
};

export default function LexikonPage() {
  return <LexiconView />;
}
