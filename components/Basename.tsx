"use client";

import type { CSSProperties, ReactNode } from "react";
import { useBasename } from "@/lib/useBasename";
import { shortAddr } from "@/lib/market-format";

interface Props {
  address: `0x${string}`;
  className?: string;
  style?: CSSProperties;
  /** Override the fallback (default: shortAddr(address)). */
  fallback?: ReactNode;
}

export function Basename({ address, className, style, fallback }: Props) {
  const { name } = useBasename(address);
  const display = name ?? fallback ?? shortAddr(address);
  return (
    <span className={className} style={style} title={address}>
      {display}
    </span>
  );
}
