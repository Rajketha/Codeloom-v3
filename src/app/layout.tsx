import type { Metadata, Viewport } from "next";
import "./globals.css";
import ErrorBoundary from "@/components/ErrorBoundary";
import { NexusProvider } from "@/context/NexusContext";

export const metadata: Metadata = {
  title: "CodeLoom V3 | Universal Learning Oracle",
  description: "Master the fabric of reality through high-performance code education.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "CodeLoom V3",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0F172A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className="h-full bg-slate-950 text-slate-50 selection:bg-azure/30 selection:text-white antialiased overflow-x-hidden">
        <NexusProvider>
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </NexusProvider>
      </body>
    </html>
  );
}
