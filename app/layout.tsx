import type { Metadata } from "next";
import { Archivo, Gaegu, Patrick_Hand } from "next/font/google";
import "./globals.css";
import "./theme.css";
import { getContent } from "@/lib/content";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const patrick = Patrick_Hand({ variable: "--font-patrick", subsets: ["latin"], weight: "400" });

const gaegu = Gaegu({ variable: "--font-gaegu", subsets: ["latin"], weight: "700" });

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return {
    title: {
      default: `Jeth.Dev — ${profile.title}`,
      template: `%s | Jeth.Dev`,
    },
    description: profile.tagline,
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
      <body className="antialiased">{children}</body>
    </html>
  );
}
