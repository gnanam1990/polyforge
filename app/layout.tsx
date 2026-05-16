import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: "PolyForge — Vibe-to-market on Base",
  description:
    "Turn a plain-English question and a vibe into a fully deployed prediction market on Base — in under three minutes.",
  other: {
    "talentapp:project_verification":
      "0a1c9cd288e8b62b58f1466f4f4a523c0ecd74b3a201cab61a706b40414f608cb8c004db9d7fbb6a404df2d66a56a77f05ecf4fbecc9bf0a89fab9b353538cc8",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col tabular-nums">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
