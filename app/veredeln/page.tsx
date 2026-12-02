import type { Metadata } from "next";
import { GraftingView } from "@/components/GraftingView";

export const metadata: Metadata = {
  title: "Veredeln",
  description: "Veredeln von Pflanzen: zwölf Techniken mit Bild, Schwierigkeit, Jahreszeit, Utensilien, Schritten und Nachsorge, plus ein Glossar von A bis Z.",
};

export default function VeredelnPage() {
  return <GraftingView />;
}
