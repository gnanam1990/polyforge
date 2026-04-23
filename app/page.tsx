import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { VibeGallery } from "@/components/VibeGallery";
import { LiveMarkets } from "@/components/LiveMarkets";
import { FinalCTA } from "@/components/FinalCTA";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <VibeGallery />
        <LiveMarkets />
        <FinalCTA />
      </main>
      <Footer />
    </>
  );
}
