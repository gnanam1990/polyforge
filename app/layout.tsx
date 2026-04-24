import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: "PolyForge — Vibe-to-market on Base",
  description:
    "Turn a plain-English question and a vibe into a fully deployed prediction market on Base — in under three minutes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#05060A] text-[#EDEFF5] tabular-nums">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
