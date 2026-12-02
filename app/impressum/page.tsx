import type { Metadata } from "next";
import { LegalArticle } from "@/components/LegalArticle";

export const metadata: Metadata = {
  title: "Impressum",
  description:
    "Impressum gemäß § 5 DDG für exotimap.com, betrieben von Exoteninsel (Simone Thomas, Wilsdruff).",
};

export default function ImpressumPage() {
  return <LegalArticle kind="impressum" />;
}
