import "./globals.css";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter-family",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-syne-family",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-mono-family",
});

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://shade.tr");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SHADE — Kaydırmayı Bırak, İzlemeye Başla",
    template: "%s | SHADE",
  },
  description: "Dijital platformlar arasında saatlerce gezinmeyi bırak. Sana en uygun film ve diziyi saniyeler içinde keşfet.",
  applicationName: "SHADE",
  keywords: [
    "film takip",
    "film listesi",
    "izleme listesi",
    "film önerisi",
    "sinema",
    "movie tracker",
    "watchlist",
    "SHADE",
    "Shade Helps Audience Discover Entertainment",
  ],
  authors: [{ name: "SHADE" }],
  creator: "SHADE",
  publisher: "SHADE",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "SHADE — Kaydırmayı Bırak, İzlemeye Başla",
    description: "Dijital platformlar arasında saatlerce gezinmeyi bırak. Sana en uygun film ve diziyi saniyeler içinde keşfet.",
    url: siteUrl,
    siteName: "SHADE",
    locale: "tr_TR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SHADE — Kaydırmayı Bırak, İzlemeye Başla",
    description: "Dijital platformlar arasında saatlerce gezinmeyi bırak. Sana en uygun film ve diziyi saniyeler içinde keşfet.",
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
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SHADE",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0f1a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

import BottomNav from "@/components/BottomNav";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { AuthProvider } from "@/context/AuthContext";
import { AppDataProvider } from "@/context/AppDataContext";
import MainContentWrapper from "@/components/MainContentWrapper";
import LanguageSync from "@/components/LanguageSync";
import { NavigationProvider } from "@/context/NavigationContext";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className={`h-full antialiased ${plusJakartaSans.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-[--color-bg] text-[--color-text] font-inter antialiased">
        <ServiceWorkerRegister />
        <AuthProvider>
          <LanguageSync />
          <AppDataProvider>
            <NavigationProvider>
              <BottomNav />
              <MainContentWrapper>{children}</MainContentWrapper>
            </NavigationProvider>
          </AppDataProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
