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

// الوصف اللي يظهر في محركات البحث وبطاقة المعاينة
const siteDescription =
  "منصة عربية تعرض مشاكل حقيقية من كل المجالات، لتستلهم منها فكرة مشروعك أو حلًا تشارك به في هاكاثون.";

export const metadata: Metadata = {
  // عنوان الموقع الأساسي، تبنى منه روابط الصور في بطاقات المعاينة
  metadataBase: new URL("https://hall-delta.vercel.app"),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteDescription,
  // بطاقة المعاينة عند نشر الرابط في لينكدإن وغيره
  openGraph: {
    type: "website",
    locale: "ar_SA",
    siteName: siteConfig.name,
    title: "حلّ تُلهمك تبتكر حلولًا تصنع فرق حقيقي",
    description: siteDescription,
  },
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