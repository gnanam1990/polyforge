import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { AskPanel } from "@/components/ask/AskPanel";
import { NIGHT, SANS, Sun } from "@/lib/onchain-summer-theme";

export const metadata: Metadata = {
  title: "Ask | PolyForge",
  description: "Ask about PolyForge markets on Base Sepolia. OpenUI picks the screen; PolyForge code supplies every number.",
};

export default function AskPage() {
  return (
    <>
      <Nav />
      <main className="relative flex-1 overflow-hidden" style={{ color: NIGHT, fontFamily: SANS }}>
        <Sun />
        <div className="relative z-10 mx-auto max-w-4xl px-6 pb-20 pt-12">
          <AskPanel />
        </div>
      </main>
    </>
  );
}
