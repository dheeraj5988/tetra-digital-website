import { cn } from "@/lib/utils";

/**
 * Tetra mark — a tetrahedron rendered as four triangular facets (tetra = four),
 * finished in the brand cyan→violet gradient. Scales cleanly at any size.
 */
export function LogoMark({ className, id = "tetra" }: { className?: string; id?: string }) {
  const gid = `${id}-grad`;
  const lid = `${id}-lit`;
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Tetra logo">
      <defs>
        <linearGradient id={gid} x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#67e8f9" />
          <stop offset="0.5" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
        <linearGradient id={lid} x1="15" y1="23" x2="33" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#a5f3fc" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      {/* three outer facets */}
      <path d="M24 6 L15 23 L33 23 Z" fill={`url(#${gid})`} />
      <path d="M6 40 L15 23 L24 40 Z" fill={`url(#${gid})`} opacity="0.9" />
      <path d="M42 40 L33 23 L24 40 Z" fill={`url(#${gid})`} opacity="0.9" />
      {/* central lit facet */}
      <path d="M15 23 L33 23 L24 40 Z" fill={`url(#${lid})`} />
    </svg>
  );
}

/** Mark inside a rounded gradient tile — used in nav/admin headers. */
export function LogoTile({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid place-items-center rounded-xl bg-gradient-to-br from-brand-500/25 to-violetx-500/25 ring-1 ring-foreground/10",
        className
      )}
    >
      <LogoMark className="h-[64%] w-[64%]" />
    </span>
  );
}

/** Full lockup: mark + wordmark. */
export function LogoLockup({
  className,
  tileClassName,
}: {
  className?: string;
  tileClassName?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoTile className={cn("h-9 w-9", tileClassName)} />
      <span className="font-display text-lg font-bold tracking-tight">
        Tetra<span className="text-gradient">Digital</span>
      </span>
    </span>
  );
}
