import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
// 1. Import ThemeProvider ที่เราสร้างไว้ (เช็ค path ให้ถูกนะครับ)
import { ThemeProvider } from "@/components/ThemeProvider"; 

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Q-Vision | QA Automation Dashboard",
  description: "Real-time quality and velocity monitoring",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning> {/* เพิ่ม suppressHydrationWarning เพื่อป้องกัน error เรื่อง theme ตอนโหลดหน้าแรก */}
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* 2. นำ ThemeProvider มาครอบ children ไว้ */}
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}