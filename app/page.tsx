import type { Metadata } from "next";
import { HomeView } from "@/components/HomeView";

const description =
  "Botanischer Atlas: Kladogramm, Lexikon, Klima- und Garten-Check, Spotter-Entdecker und Fruit Memory.";

export const metadata: Metadata = {
  description,
  openGraph: {
    title: "exotimap",
    description,
    url: "https://www.exotimap.com",
    images: [{ url: "/api/og?type=home&lang=de", width: 1200, height: 630, alt: "exotimap" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "exotimap",
    description,
    images: ["/api/og?type=home&lang=de"],
  },
};

export default function HomePage() {
  return <HomeView />;
}
