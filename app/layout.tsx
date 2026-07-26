import type { Metadata } from "next";
import { Baloo_2, Caveat, Nunito } from "next/font/google";
import { SiteChrome } from "@/components/site-chrome";
import "7.css/dist/7.scoped.css";
import "./globals.css";

const display = Baloo_2({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700", "800"],
});

const body = Nunito({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700", "800"],
});

const handwriting = Caveat({
  subsets: ["latin"],
  variable: "--font-hand",
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "MemoryRoll — The Very Unofficial Archive",
  description:
    "Four years, six friends, and a suspicious number of photographs. A tiny digital scrapbook for the people who made college feel like home.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} ${handwriting.variable}`}>
        <SiteChrome />
        {children}
      </body>
    </html>
  );
}
