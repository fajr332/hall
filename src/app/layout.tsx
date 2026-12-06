import type { Metadata } from "next";
import { El_Messiri, Rakkas } from "next/font/google";
import { siteConfig } from "@/lib/site";
import "@/styles/globals.css";

const bodyFont = El_Messiri({
  subsets: ["arabic", "latin"],
  variable: "--font-body",
  display: "swap",
});

const logoFont = Rakkas({
  weight: "400",
  subsets: ["arabic", "latin"],
  variable: "--font-rakkas",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={`${bodyFont.variable} ${logoFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}