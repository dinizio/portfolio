import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getSiteUrl } from "@/lib/site-url";
import {
  AUTHOR,
  HOME_DESCRIPTION,
  HOME_TITLE,
  SITE_NAME,
  buildOgImageUrl,
} from "@/lib/seo";
import { EB_Garamond } from "next/font/google";
import { cn } from "@/lib/utils";

const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  variable: "--font-sans",
});

const siteUrl = getSiteUrl();
const defaultImage = buildOgImageUrl(HOME_TITLE, HOME_DESCRIPTION, siteUrl);

export const metadata: Metadata = {
  metadataBase: siteUrl,
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  title: { default: HOME_TITLE, template: "%s | Mateo Aleman" },
  description: HOME_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: AUTHOR.name, url: "/about" }],
  creator: AUTHOR.name,
  publisher: AUTHOR.name,
  category: "technology",
  formatDetection: { email: false, address: false, telephone: false },
  ...(siteUrl ? { alternates: { types: { "application/rss+xml": "/feed.xml" } } } : {}),
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: "/",
    ...(defaultImage
      ? { images: [{ url: defaultImage, width: 1200, height: 630, alt: HOME_TITLE }] }
      : {}),
  },
  twitter: {
    card: defaultImage ? "summary_large_image" : "summary",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    ...(defaultImage ? { images: [defaultImage] } : {}),
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#191B1C",
  colorScheme: "dark",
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
