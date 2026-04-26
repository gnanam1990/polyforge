"use client";

import { useAccount } from "wagmi";
import { useSponsorability } from "@/lib/contracts/useSponsorableWrite";
import { MONO, NIGHT, SUN } from "@/lib/onchain-summer-theme";

interface Props {
  className?: string;
}

export function SponsorshipBadge({ className }: Props) {
  const { isConnected } = useAccount();
  const { paymasterSupported, remaining } = useSponsorability();

  if (!isConnected || !paymasterSupported) return null;

  const sponsorable = remaining > 0;
  const label = sponsorable
    ? `✦ Gasless (${remaining}/5 left)`
    : "⛽ Pay gas";

  return (
    <span
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        background: NIGHT,
        color: SUN,
        fontFamily: MONO,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        padding: "5px 10px",
        borderRadius: 999,
      }}
    >
      {label}
    </span>
  );
}
