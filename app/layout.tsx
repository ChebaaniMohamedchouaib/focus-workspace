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
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000"
  ),
  title: "Focus Workspace",
  description: "Your ultimate offline-first productivity hub. Manage your time, agenda, and notes seamlessly.",
  manifest: "/manifest.json",
  applicationName: "Focus Workspace",
  keywords: ["productivity", "pomodoro", "timer", "offline", "workspace", "notes", "agenda"],
  openGraph: {
    type: "website",
    title: "Focus Workspace | Stay in the moment",
    description: "Your ultimate offline-first productivity hub. Manage your time, agenda, and notes seamlessly without internet.",
    siteName: "Focus Workspace",
    images: [{
      url: "/icon-512x512.png",
      width: 512,
      height: 512,
      alt: "Focus Workspace Cover"
    }]
  },
  twitter: {
    card: "summary",
    title: "Focus Workspace",
    description: "Your ultimate offline-first productivity hub.",
    images: ["/icon-512x512.png"]
  },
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
import { Providers } from "../components/Providers";
import QuickAddFAB from "../components/QuickAddFAB";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="h-screen flex flex-col bg-background overflow-hidden text-foreground font-sans">
        <Providers>
          <ServiceWorkerRegister />
          <main className="flex-1 overflow-y-auto pb-20">
            {children}
          </main>
          <QuickAddFAB />
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
