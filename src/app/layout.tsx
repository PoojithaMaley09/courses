import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AppSessionProvider from '@/components/SessionProvider';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LearnWave",
  description: "LearnWave turns topics and syllabi into unit-wise AI study plans with most-viewed YouTube videos, quizzes, and progress tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white text-gray-900`}
      >
        <noscript>
          LearnWave needs JavaScript enabled to load interactive features like course generation, syllabus extraction, and progress tracking.
        </noscript>
        <AppSessionProvider>{children}</AppSessionProvider>
      </body>
    </html>
  );
}
