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
  maximumScale: 1,
  userScalable: false,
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
      className={`${geist.variable} h-full touch-pan-y antialiased`}
    >
      <body className="min-h-full w-full max-w-full min-w-0 touch-pan-y overflow-x-clip font-sans text-ink">
        <style>{`html,body{width:100%;max-width:100%;overflow-x:clip;overflow-y:auto;touch-action:pan-y;overscroll-behavior-x:none;-webkit-text-size-adjust:100%;text-size-adjust:100%}`}</style>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{document.documentElement.dataset.theme="dark";var l=localStorage.getItem("exotimap-lang");var q=new URLSearchParams(location.search).get("lang");var lang=q||l;if(lang)document.documentElement.lang=lang;var block=function(e){e.preventDefault();};document.addEventListener("gesturestart",block,{passive:false});document.addEventListener("gesturechange",block,{passive:false});}catch(e){}})();`,
          }}
        />
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
