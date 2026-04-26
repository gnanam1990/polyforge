import type { CSSProperties, ReactNode } from "react";
import type { Vibe } from "@/lib/vibes";

function borderWidthFor(style: Vibe["layout"]["borderStyle"]): string {
  if (style === "hairline") return "1px";
  if (style === "solid") return "2px";
  return "4px";
}

function paddingFor(density: Vibe["layout"]["density"]): string {
  if (density === "sparse") return "24px";
  if (density === "balanced") return "16px";
  return "12px";
}

interface VibeProviderProps {
  vibe: Vibe;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function VibeProvider({
  vibe,
  children,
  className,
  style,
}: VibeProviderProps) {
  const vars: Record<string, string> = {
    "--bg": vibe.colors.bg,
    "--bg-elev": vibe.colors.bgElev,
    "--fg": vibe.colors.fg,
    "--muted": vibe.colors.muted,
    "--border": vibe.colors.border,
    "--accent": vibe.colors.accent,
    "--yes": vibe.colors.yes,
    "--no": vibe.colors.no,
    "--button-text": vibe.colors.buttonText,
    "--yes-text": vibe.colors.yesText,
    "--no-text": vibe.colors.noText,
    "--font-display": vibe.typography.displayFont,
    "--font-body": vibe.typography.bodyFont,
    "--font-mono": vibe.typography.monoFont,
    "--easing": vibe.motion.easing,
    "--duration": `${vibe.motion.durationBase}ms`,
    "--radius": `${vibe.layout.radius}px`,
    "--border-width": borderWidthFor(vibe.layout.borderStyle),
    "--pad": paddingFor(vibe.layout.density),
  };

  return (
    <div
      data-vibe={vibe.key}
      className={className}
      style={{ ...(vars as CSSProperties), ...style }}
    >
      {children}
    </div>
  );
}
