import type { Metadata, Viewport } from "next";
import "./globals.css";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
  ),
  title: "KAUNJIKA PLUG — Luxury Fashion & Lifestyle",
  description:
    "Curated 1-of-1 second-hand fashion in Malawi. Buy or rent for video shoots. 100% upfront. Unlock The PLUG.",
  applicationName: "KAUNJIKA PLUG",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.ico",
    apple: "/icon-192.png",
  },
  openGraph: {
    title: "KAUNJIKA PLUG — Luxury Fashion & Lifestyle",
    description:
      "Curated 1-of-1 second-hand fashion in Malawi. Buy or rent for video shoots. 100% upfront.",
    url: "/",
    siteName: "KAUNJIKA PLUG",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "KAUNJIKA PLUG",
      },
    ],
    locale: "en_MW",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "KAUNJIKA PLUG — Luxury Fashion & Lifestyle",
    description:
      "Curated 1-of-1 second-hand fashion in Malawi. Buy or rent for video shoots.",
    images: ["/og-image.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#241D18",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;0,6..96,600;0,6..96,700;1,6..96,400;1,6..96,600&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}