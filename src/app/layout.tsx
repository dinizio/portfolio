import type { Metadata } from "next";
import "./globals.css";
import { getSiteUrl } from "@/lib/site-url";
import { EB_Garamond } from "next/font/google";
import { cn } from "@/lib/utils";

const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: { default: "Mateo Aleman's Blog", template: "%s | Mateo Aleman" },
  description: "Mateo Aleman's Portfolio and Blog",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", ebGaramond.variable)}>
      <body>{children}</body>
    </html>
  );
}
