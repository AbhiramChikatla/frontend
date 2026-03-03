import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/sonner";
import { AppSidebar } from "@/components/app-sidebar";
import "./globals.css";

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LearnHub - Learning Management Platform",
  description:
    "A modern admin dashboard for managing students, courses, modules, payments, and more.",
};

export const viewport: Viewport = {
  themeColor: "#1a1a2e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <AppSidebar />
        <main className="ml-64 min-h-screen bg-background">
          <div className="mx-auto max-w-7xl px-6 py-8">{children}</div>
        </main>
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
