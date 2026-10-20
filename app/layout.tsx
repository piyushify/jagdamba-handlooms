import type { Metadata, Viewport } from "next";
import { Mukta, Yatra_One } from "next/font/google";
import Providers from "@/components/Providers";
import { site } from "@/lib/data";
import "./globals.css";

const brand = Yatra_One({ weight: "400", subsets: ["latin", "devanagari"], variable: "--font-yatra", display: "swap" });
const readable = Mukta({ weight: ["400", "500", "600", "700"], subsets: ["latin", "devanagari"], variable: "--font-mukta", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Handloom shawls, lungis and more`, template: `%s | ${site.name}` },
  description: "Explore handloom shawls, lungis and more at Jagdamba Handlooms in Shillong. Pay online and arrange shop pickup or courier delivery.",
  openGraph: { siteName: site.name, type: "website", locale: "en_IN" },
};
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${brand.variable} ${readable.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased"><Providers>{children}</Providers></body>
    </html>
  );
}
