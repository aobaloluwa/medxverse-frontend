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
    process.env.NEXT_PUBLIC_APP_URL || "https://medxverse-frontend.vercel.app"
  ),
  openGraph: {
    title: "MedXverse | Hospital Management System",
    description: "Comprehensive Healthcare & Hospital Management System",
    url: "/",
    siteName: "MedXverse",
    images: [
      {
        url: "/og-image.png",
        width: 2400,
        height: 1200,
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
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthSessionGuard />
        {children}
        <PersistentTelemedicineCall />
        <IncomingTelemedicineCallBanner />
      </body>
    </html>
  );
}