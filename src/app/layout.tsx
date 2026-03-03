import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "GlobalPriceView – India Edition | Live Commodity Prices, Charts & Forecasts",
    template: "%s | GlobalPriceView India",
  },
  description:
    "Track live commodity prices across India – vegetables, metals, grains, fuel & more. View historical charts, price forecasts, and hyperlocal data for every state.",
  keywords: [
    "commodity prices India",
    "gold price today India",
    "vegetable prices India",
    "petrol price today",
    "onion price today",
    "rice price India",
    "commodity forecast India",
    "price trend India",
  ],
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://globalpriceview.in"),
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "GlobalPriceView – India Edition",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Header />
        <main className="min-h-[calc(100vh-140px)]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
