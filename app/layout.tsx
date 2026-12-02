import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { PreferencesProvider } from "@/components/Preferences";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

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
      suppressHydrationWarning
      className={`${geist.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans text-ink">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var l=localStorage.getItem("exotimap-lang");var q=new URLSearchParams(location.search).get("lang");var lang=q||l;if(lang)document.documentElement.lang=lang;var t=localStorage.getItem("exotimap-theme");var dark=t==="dark"||((t!=="light")&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=dark?"dark":"light";}catch(e){}})();`,
          }}
        />
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
