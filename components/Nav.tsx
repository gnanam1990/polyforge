"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  BASE,
  MONO,
  NIGHT,
  SANS,
  SERIF,
  SUN,
} from "@/lib/onchain-summer-theme";

interface NavLink {
  href: string;
  label: string;
  /** When set, link is "active" if pathname starts with this prefix.
   *  Otherwise active = pathname === href. */
  matchPrefix?: string;
}

const LINKS: NavLink[] = [
  { href: "/#live-markets", label: "Markets" },
  { href: "/create", label: "Create" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "#", label: "Docs" },
];

function isActive(pathname: string, link: NavLink): boolean {
  if (link.href === "#") return false;
  if (link.matchPrefix) return pathname.startsWith(link.matchPrefix);
  const path = link.href.split("#")[0] || "/";
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(path + "/");
}

export function Nav() {
  const pathname = usePathname() ?? "/";

  return (
    <header
      className="sticky top-0 z-50"
      style={{ paddingTop: 12 }}
    >
      <div
        className="relative mx-auto flex max-w-6xl items-center justify-between gap-6 rounded-2xl px-5 py-3"
        style={{
          background: "#FFFFFF",
          color: NIGHT,
          boxShadow: "0 12px 32px rgba(10,11,31,0.18)",
          border: "1px solid rgba(10,11,31,0.08)",
          marginLeft: 16,
          marginRight: 16,
        }}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span
            aria-hidden
            style={{
              background: BASE,
              color: "#FFFFFF",
              padding: "3px 7px",
              borderRadius: 3,
              fontWeight: 800,
              fontSize: 11,
              letterSpacing: "0.18em",
              fontFamily: MONO,
            }}
          >
            ◆ BASE
          </span>
          <span
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 22,
              letterSpacing: "-0.015em",
              color: NIGHT,
              fontWeight: 500,
              lineHeight: 1,
            }}
          >
            polyforge
          </span>
        </Link>

        {/* Links — absolutely centered to the full nav width so logo/connect
            asymmetry doesn't shift them off-center. */}
        <nav
          className="hidden items-center gap-7 md:flex"
          style={{
            fontFamily: SANS,
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            pointerEvents: "auto",
          }}
        >
          {LINKS.map((l) => {
            const active = isActive(pathname, l);
            return (
              <Link
                key={l.label}
                href={l.href}
                className="relative text-[14px] font-medium transition-colors"
                style={{
                  color: active ? BASE : NIGHT,
                  opacity: l.href === "#" ? 0.45 : 1,
                  cursor: l.href === "#" ? "not-allowed" : "pointer",
                }}
              >
                {l.label}
                {active && (
                  <span
                    aria-hidden
                    className="absolute left-0 right-0 h-[3px] rounded-full"
                    style={{ background: SUN, bottom: -8 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Connect */}
        <div className="flex items-center gap-3">
          <SummerConnectButton />
        </div>
      </div>
    </header>
  );
}

/* ─── ConnectButton themed for Onchain Summer ─────────────────────── */

function SummerConnectButton() {
  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        mounted,
      }) => {
        const ready = mounted;
        const connected = ready && account && chain;

        return (
          <div
            {...(!ready && {
              "aria-hidden": true,
              style: { opacity: 0, pointerEvents: "none", userSelect: "none" },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <button
                    type="button"
                    onClick={openConnectModal}
                    className="rounded-full px-4 py-2 text-sm font-semibold transition-transform hover:scale-[1.02]"
                    style={{
                      background: BASE,
                      color: "#FFFFFF",
                      fontFamily: SANS,
                      minHeight: 44,
                      boxShadow:
                        "0 8px 20px -6px rgba(0,82,255,0.45), inset 0 1px 0 rgba(255,255,255,0.18)",
                    }}
                  >
                    Connect wallet
                  </button>
                );
              }
              if (chain.unsupported) {
                return (
                  <button
                    type="button"
                    onClick={openChainModal}
                    className="rounded-full px-4 py-2 text-sm font-semibold"
                    style={{
                      background: "#E63B5C",
                      color: "#FFFFFF",
                      fontFamily: SANS,
                      minHeight: 44,
                    }}
                  >
                    Wrong network
                  </button>
                );
              }
              return (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={openChainModal}
                    className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium sm:inline-flex"
                    style={{
                      background: "rgba(0,82,255,0.08)",
                      color: BASE,
                      fontFamily: MONO,
                      border: "1px solid rgba(0,82,255,0.18)",
                    }}
                  >
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full"
                      style={{
                        background: "#22D58A",
                        boxShadow: "0 0 6px #22D58A",
                      }}
                    />
                    {chain.name?.replace(" Sepolia", "") ?? "Base"}
                  </button>
                  <button
                    type="button"
                    onClick={openAccountModal}
                    className="rounded-full px-4 py-2 text-sm font-semibold transition-transform hover:scale-[1.02]"
                    style={{
                      background: BASE,
                      color: "#FFFFFF",
                      fontFamily: SANS,
                      minHeight: 44,
                      boxShadow:
                        "0 8px 20px -6px rgba(0,82,255,0.45), inset 0 1px 0 rgba(255,255,255,0.18)",
                    }}
                  >
                    {account.displayName}
                  </button>
                </div>
              );
            })()}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
}
