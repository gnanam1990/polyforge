"use client";

import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";

const LINKS = [
  { href: "#live-markets", label: "Explore" },
  { href: "/create", label: "Create" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#", label: "Docs" },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#1E2330] bg-[#05060A]/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="relative grid h-8 w-8 place-items-center rounded-lg bg-[#0052FF] shadow-[0_0_24px_-4px_rgba(0,82,255,0.7)]">
            <span className="block h-2.5 w-2.5 rounded-[2px] bg-white" />
          </span>
          <span className="font-display text-xl font-medium tracking-tight text-white">
            PolyForge
          </span>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-[#5F93FF] sm:inline">
            BASE
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="text-sm text-[#A5ABBD] transition-colors hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <ConnectButton
            showBalance={false}
            chainStatus={{ largeScreen: "icon", smallScreen: "none" }}
            accountStatus={{ largeScreen: "address", smallScreen: "avatar" }}
          />
        </div>
      </div>
    </header>
  );
}
