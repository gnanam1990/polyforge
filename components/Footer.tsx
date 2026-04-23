import Link from "next/link";

const PRODUCT = [
  { href: "/create", label: "Create market" },
  { href: "#live-markets", label: "Explore" },
  { href: "#vibes", label: "Vibes" },
  { href: "#how-it-works", label: "How it works" },
];

const RESOURCES = [
  { href: "#", label: "Docs" },
  { href: "#", label: "GitHub" },
  { href: "#", label: "Base Batches 004" },
  { href: "#", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="relative border-t border-[#1E2330] bg-[#05060A] py-16">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <span className="relative grid h-8 w-8 place-items-center rounded-lg bg-[#0052FF]">
                <span className="block h-2.5 w-2.5 rounded-[2px] bg-white" />
              </span>
              <span className="font-display text-xl font-medium text-white">
                PolyForge
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5F93FF]">
                BASE
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm text-[#8A8FA0]">
              Vibe-to-prediction-market, deployed to Base. Built for Base
              Batches 004.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#1E2330] bg-white/[0.03] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A5ABBD]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00FFA3] shadow-[0_0_8px_#00FFA3]" />
              All systems operational
            </div>
          </div>

          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8A8FA0]">
              Product
            </div>
            <ul className="mt-4 space-y-2.5">
              {PRODUCT.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-[#A5ABBD] transition-colors hover:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8A8FA0]">
              Resources
            </div>
            <ul className="mt-4 space-y-2.5">
              {RESOURCES.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm text-[#A5ABBD] transition-colors hover:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#1E2330] pt-6 text-xs text-[#8A8FA0] md:flex-row md:items-center">
          <span>© {new Date().getFullYear()} PolyForge. All rights reserved.</span>
          <span className="font-mono uppercase tracking-[0.18em]">
            Powered by <span className="text-[#5F93FF]">Base</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
