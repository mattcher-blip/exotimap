import type { Metadata } from "next";
import { CladogramExplorer } from "@/components/CladogramExplorer";

const title = "Kladogramm";
const description =
  "Interaktives Beispielkladogramm von den Landpflanzen bis zur Familie der Myrtengewächse (Myrtaceae). Verschieben, zoomen und Knoten nachlesen.";
const ogImage = "/api/og?type=home&title=Kladogramm&lang=de";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    url: "https://www.exotimap.com/kladogramm",
    siteName: "exotimap",
    type: "website",
    images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImage],
  },
};

export default function KladogrammPage() {
  return <CladogramExplorer />;
}
