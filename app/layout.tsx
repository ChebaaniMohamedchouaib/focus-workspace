import type { Metadata,Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false, // لمنع التقريب العشوائي في الهاتف
};
export const metadata: Metadata = {
  title: "Focus Workspace",
  description: "Stay in the moment.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true, // يخبر الآيفون أنه تطبيق مستقل بدون شريط متصفح
    statusBarStyle: "black-translucent",
    title: "Focus", // الاسم الذي يظهر على شاشة الآيفون
    startupImage: [
      "/icon-512x512.png" // صورة الغلاف (Splash Screen) التي تظهر أثناء الإقلاع
    ],
  },
  icons: {
    apple: "/icon-192x192.png", // الأيقونة المعتمدة لنظام آبل
  },
};

import BottomNav from "../components/BottomNav";
import ServiceWorkerRegister from "../components/ServiceWorkerRegister";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="h-screen flex flex-col bg-[#0A0A0A] overflow-hidden text-white font-sans">
        <ServiceWorkerRegister />
        <main className="flex-1 overflow-y-auto pb-20">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
