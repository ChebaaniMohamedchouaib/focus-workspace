import type { Metadata, Viewport } from "next";
import "./globals.css";

// System font fallback — no Google Fonts network dependency
const geistSans = { variable: "--font-geist-sans" };
const geistMono = { variable: "--font-geist-mono" };
export const viewport: Viewport = {
  themeColor: "#0D0E12",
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
};

import BottomNav from "../components/BottomNav";
import ServiceWorkerRegister from "../components/ServiceWorkerRegister";
import { Providers } from "../components/Providers";
import QuickAddFAB from "../components/QuickAddFAB";
import { AppShell } from "../components/ui/AppShell";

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
      <body className="h-screen w-screen bg-black overflow-hidden text-foreground font-sans flex justify-center">
        <Providers>
          <ServiceWorkerRegister />
          <AppShell>
            <main className="flex-1 overflow-y-auto pb-20">
              {children}
            </main>
            <QuickAddFAB />
            <BottomNav />
          </AppShell>
        </Providers>
      </body>
    </html>
  );
}
