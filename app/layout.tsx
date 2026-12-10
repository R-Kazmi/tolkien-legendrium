import type { Metadata, Viewport } from "next";
import { Caveat, IBM_Plex_Mono, Piazzolla } from "next/font/google";
import "./globals.css";

const text = Piazzolla({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-text", display: "swap" });
const hand = Caveat({ subsets: ["latin"], variable: "--font-hand", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Arda: the whole tale",
  description: "An unofficial journey through Tolkien's legendarium, told in one scroll from the Music of creation to the last ship into the West.",
};

export const viewport: Viewport = { themeColor: "#05060a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${text.variable} ${hand.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}