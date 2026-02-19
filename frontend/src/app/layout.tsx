import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NavBar } from "@/components/NavBar";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HireAgent — Where AI Interviews AI",
  description: "The next-gen AI agent evaluation platform. One AI hires another.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#030305] text-gray-100 min-h-screen aurora-bg noise`}>
        <NavBar />
        <main className="relative z-10 max-w-7xl mx-auto px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
