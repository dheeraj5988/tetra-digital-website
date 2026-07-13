import { cn } from "@/lib/utils";
import { brandGlyphs } from "@/lib/brands.generated";

// Styled monogram fallbacks for brands not covered by the glyph set.
const MONOGRAMS: Record<string, { label: string; className: string }> = {
  "jiohotstar-super": { label: "JH", className: "from-sky-500 to-indigo-700" },
  "zee5-premium": { label: "Z5", className: "from-fuchsia-500 to-purple-700" },
  "microsoft-365-family": { label: "365", className: "from-sky-500 to-blue-700" },
  "xbox-game-pass-ultimate": { label: "Xb", className: "from-green-500 to-emerald-700" },
  "sonyliv-premium": { label: "SL", className: "from-slate-600 to-slate-900" },
  "jiosaavn-pro": { label: "JS", className: "from-green-500 to-teal-700" },
  "midjourney-standard": { label: "MJ", className: "from-slate-100 to-slate-400" },
  "procreate-dreams": { label: "Pr", className: "from-orange-500 to-amber-700" },
};

const SIZES = {
  sm: "h-10 w-10 rounded-xl text-sm",
  md: "h-12 w-12 rounded-2xl text-base",
  lg: "h-14 w-14 rounded-2xl text-lg",
  xl: "h-16 w-16 rounded-[1.25rem] text-xl",
};

/**
 * Brand-accurate product logo.
 * - Real vector glyph on a light "app-icon" tile when available.
 * - Otherwise a gradient monogram derived from the product.
 */
export function BrandLogo({
  slug,
  name,
  size = "md",
  className,
}: {
  slug: string;
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const glyph = brandGlyphs[slug];
  const sizeClass = SIZES[size];

  if (glyph) {
    return (
      <div
        className={cn(
          "grid shrink-0 place-items-center bg-background shadow-sm ring-1 ring-foreground/10",
          sizeClass,
          className
        )}
        title={glyph.title}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-[58%] w-[58%]"
          fill={glyph.hex}
          role="img"
          aria-label={`${glyph.title} logo`}
        >
          <path d={glyph.path} />
        </svg>
      </div>
    );
  }

  const mono = MONOGRAMS[slug];
  const label = mono?.label ?? name.slice(0, 1).toUpperCase();
  return (
    <div
      className={cn(
        "grid shrink-0 place-items-center bg-gradient-to-br font-bold text-white shadow-sm",
        mono?.className ?? "from-brand-400 to-violetx-500",
        sizeClass,
        className
      )}
      aria-label={`${name} logo`}
    >
      {label}
    </div>
  );
}
