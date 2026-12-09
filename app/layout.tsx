import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { AnalyticsBeacon } from "@/components/AnalyticsBeacon";
import { PreferencesProvider } from "@/components/Preferences";
import { localeBootScript } from "@/lib/localeChoice";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.exotimap.com"),
  title: {
    default: "exotimap — Kladogramm der Landpflanzen und Myrtengewächse",
    template: "%s — exotimap",
  },
  description:
    "Verständliche Einführung in Kladen und ein interaktives Kladogramm von den Landpflanzen bis zur Familie der Myrtengewächse (Myrtaceae).",
  openGraph: {
    type: "website",
    siteName: "exotimap",
    locale: "de_DE",
    url: "https://www.exotimap.com",
    title: "exotimap — Kladogramm der Landpflanzen und Myrtengewächse",
    description:
      "Verständliche Einführung in Kladen und ein interaktives Kladogramm von den Landpflanzen bis zur Familie der Myrtengewächse (Myrtaceae).",
    images: [{ url: "/api/og?type=home&lang=de", width: 1200, height: 630, alt: "exotimap" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "exotimap",
    description:
      "Kladogramm, Lexikon, Fruit Memory und botanische Entdeckungen.",
    images: ["/api/og?type=home&lang=de"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      data-theme="dark"
      suppressHydrationWarning
      className={`${geist.variable} h-full touch-pan-y antialiased`}
    >
      <body className="min-h-full w-full max-w-full min-w-0 touch-pan-y overflow-x-clip font-sans text-ink">
        <style>{`html,body{width:100%;max-width:100%;overflow-x:clip;overflow-y:auto;touch-action:pan-y;overscroll-behavior-x:none;-webkit-text-size-adjust:100%;text-size-adjust:100%}`}</style>
        <script
          dangerouslySetInnerHTML={{
            __html: localeBootScript(),
          }}
        />
        <PreferencesProvider>
          <AnalyticsBeacon />
          {children}
        </PreferencesProvider>
      </body>
    </html>
  );
}
