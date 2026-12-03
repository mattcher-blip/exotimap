import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { PreferencesProvider } from "@/components/Preferences";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "exotimap — Kladogramm der Landpflanzen und Myrtengewächse",
    template: "%s — exotimap",
  },
  description:
    "Verständliche Einführung in Kladen und ein interaktives Kladogramm von den Landpflanzen bis zur Familie der Myrtengewächse (Myrtaceae).",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      data-theme="dark"
      suppressHydrationWarning
      className={`${geist.variable} h-full antialiased`}
    >
      <body className="min-h-full w-full max-w-full min-w-0 overflow-x-hidden font-sans text-ink">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{document.documentElement.dataset.theme="dark";var l=localStorage.getItem("exotimap-lang");var q=new URLSearchParams(location.search).get("lang");var lang=q||l;if(lang)document.documentElement.lang=lang;}catch(e){}})();`,
          }}
        />
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
