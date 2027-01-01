import type { Metadata, Viewport } from "next";
import { Archivo, Gaegu, Patrick_Hand } from "next/font/google";
import "./globals.css";
import "./theme.css";
import PwaSetup from "@/components/PwaSetup";
import { getContent, getSeedContent } from "@/lib/content";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const patrick = Patrick_Hand({ variable: "--font-patrick", subsets: ["latin"], weight: "400" });

const gaegu = Gaegu({ variable: "--font-gaegu", subsets: ["latin"], weight: "700" });

// No visible scrollbars on any page, or on anything that scrolls inside one.
// Everything still scrolls by wheel, touch and keyboard. It is part of the page
// itself so that an old cached stylesheet can't bring them back.
const NO_SCROLLBARS =
  "*,*::before,*::after{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important;width:0;height:0}";

export const viewport: Viewport = { themeColor: "#f7f1e3" };

export async function generateMetadata(): Promise<Metadata> {
  // These are only defaults. A sleeping database must not take down the studio,
  // which has its own message for that.
  const { profile } = await getContent().catch(getSeedContent);
  return {
    title: {
      default: `Jeth.Dev — ${profile.title}`,
      template: `%s | Jeth.Dev`,
    },
    description: profile.tagline,
    manifest: "/site.webmanifest",
    icons: { icon: "/icon.svg", apple: "/icons/site-180.png" },
    openGraph: {
      title: `Jeth.Dev — ${profile.title}`,
      description: profile.tagline,
      type: "website",
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${patrick.variable} ${gaegu.variable}`}>
      <head>
        <style>{NO_SCROLLBARS}</style>
      </head>
      <body className="antialiased">
        {children}
        <PwaSetup />
      </body>
    </html>
  );
}
