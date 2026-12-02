import type { Metadata } from "next";
import { LegalArticle } from "@/components/LegalArticle";

export const metadata: Metadata = {
  title: "Datenschutz",
  description:
    "Datenschutzerklärung für exotimap.com: Verantwortliche Exoteninsel (Simone Thomas) und Hosting bei Vercel.",
};

export default function DatenschutzPage() {
  return <LegalArticle kind="privacy" />;
}
