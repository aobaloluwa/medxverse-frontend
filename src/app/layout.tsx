import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AuthSessionGuard from "@/components/auth/AuthSessionGuard";
import PersistentTelemedicineCall from "@/components/telemedicine/PersistentTelemedicineCall";
import IncomingTelemedicineCallBanner from "@/components/telemedicine/IncomingTelemedicineCallBanner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MedXverse | Hospital Management System",
  description: "Comprehensive Healthcare & Hospital Management System",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.NEXT_PUBLIC_VERCEL_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}` : "https://medxverse-frontend.vercel.app")
  ),
  openGraph: {
    title: "MedXverse | Hospital Management System",
    description: "Comprehensive Healthcare & Hospital Management System",
    url: "/",
    siteName: "MedXverse",
    images: [
      {
        url: "/og-image.png",
        secureUrl: "/og-image.png",
        width: 2400,
        height: 1200,
        type: "image/png",
        alt: "MedXverse Hospital Management System",
      },
      {
        url: "/og-image.jpg",
        secureUrl: "/og-image.jpg",
        width: 2400,
        height: 1200,
        type: "image/jpeg",
        alt: "MedXverse Hospital Management System",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MedXverse | Hospital Management System",
    description: "Comprehensive Healthcare & Hospital Management System",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta property="og:title" content="MedXverse | Hospital Management System" />
        <meta property="og:description" content="Comprehensive Healthcare & Hospital Management System" />
        <meta property="og:image" content="/og-image.png" />
        <meta property="og:image:secure_url" content="/og-image.png" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="2400" />
        <meta property="og:image:height" content="1200" />
        <meta property="og:image:alt" content="MedXverse Hospital Management System" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="MedXverse | Hospital Management System" />
        <meta name="twitter:description" content="Comprehensive Healthcare & Hospital Management System" />
        <meta name="twitter:image" content="/og-image.png" />
        <meta name="twitter:image:src" content="/og-image.png" />
        <link rel="image_src" href="/og-image.png" />
      </head>
      <body className="min-h-full flex flex-col">
        <AuthSessionGuard />
        {children}
        <PersistentTelemedicineCall />
        <IncomingTelemedicineCallBanner />
      </body>
    </html>
  );
}