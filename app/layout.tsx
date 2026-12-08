import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { HomeButton } from "@/components/HomeButton";
import "./globals.css";

export const metadata: Metadata = {
  title: "Model Y – Цахилгаан дунд оврын SUV",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="mn" className="scroll-smooth">
      <body className="bg-white font-sans leading-[1.5] text-ink antialiased">
        <Navbar />
        {children}
        <Footer />
        <HomeButton />
      </body>
    </html>
  );
}
