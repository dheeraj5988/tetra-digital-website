"use client";

import { useState, useEffect, useCallback } from "react";
import { brandGlyphs } from "@/lib/brands.generated";
import { products } from "@/lib/catalog";
import { useCart } from "@/store/cart";
import { formatPaise } from "@/lib/utils";

const MONO: Record<string, { label: string; from: string; to: string }> = {
  "jiohotstar-super": { label: "JH", from: "#38bdf8", to: "#4338ca" },
  "zee5-premium": { label: "Z5", from: "#e879f9", to: "#7e22ce" },
  "microsoft-365-family": { label: "365", from: "#38bdf8", to: "#1d4ed8" },
  "xbox-game-pass-ultimate": { label: "Xb", from: "#4ade80", to: "#059669" },
  "sonyliv-premium": { label: "SL", from: "#64748b", to: "#1e293b" },
  "jiosaavn-pro": { label: "JS", from: "#4ade80", to: "#0d9488" },
  "midjourney-standard": { label: "MJ", from: "#e2e8f0", to: "#94a3b8" },
  "procreate-dreams": { label: "Pr", from: "#f97316", to: "#d97706" },
};

interface RingDef {
  r: number;
  n: number;
  dur: number;
  dir: 1 | -1;
}

const DESKTOP: RingDef[] = [
  { r: 150, n: 3, dur: 50, dir: 1 },
  { r: 240, n: 4, dur: 62, dir: -1 },
  { r: 330, n: 5, dur: 76, dir: 1 },
  { r: 420, n: 5, dur: 92, dir: -1 },
  { r: 510, n: 5, dur: 110, dir: 1 },
  { r: 600, n: 6, dur: 128, dir: -1 },
  { r: 690, n: 6, dur: 148, dir: 1 },
];

const MOBILE: RingDef[] = [
  { r: 130, n: 3, dur: 45, dir: 1 },
  { r: 195, n: 4, dur: 56, dir: -1 },
  { r: 260, n: 5, dur: 70, dir: 1 },
  { r: 330, n: 5, dur: 86, dir: -1 },
  { r: 400, n: 5, dur: 102, dir: 1 },
  { r: 475, n: 6, dur: 118, dir: -1 },
  { r: 550, n: 6, dur: 136, dir: 1 },
];

const allLogos = products.map((p) => ({ slug: p.slug, name: p.name, id: p.id }));
const productBySlug = new Map(products.map((p) => [p.slug, p]));

function buildRings(defs: RingDef[]) {
  let idx = 0;
  return defs.map((ring) => {
    const logos: { slug: string; name: string; id: string }[] = [];
    for (let i = 0; i < ring.n && idx < allLogos.length; i++, idx++) {
      logos.push(allLogos[idx]);
    }
    return { ...ring, logos };
  });
}

export function ConcentricRings() {
  const [mounted, setMounted] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [hoveredRing, setHoveredRing] = useState<number | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const addItem = useCart((s) => s.addItem);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    setMobile(mq.matches);
    setMounted(true);
    const h = (e: MediaQueryListEvent) => setMobile(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);

  const handleClick = useCallback(
    (slug: string) => {
      const seed = productBySlug.get(slug);
      if (seed) addItem({ ...seed, currency: "INR", active: true, stock: 99 }, 1);
    },
    [addItem]
  );

  if (!mounted) return null;

  const rings = buildRings(mobile ? MOBILE : DESKTOP);
  const tile = mobile ? 40 : 50;
  const maskGrad = mobile
    ? "radial-gradient(ellipse 75% 44% at 50% 40%, transparent 0%, transparent 35%, rgba(0,0,0,0.2) 55%, rgba(0,0,0,0.6) 75%, black 100%)"
    : "radial-gradient(ellipse 48% 48% at 50% 42%, transparent 0%, transparent 30%, rgba(0,0,0,0.12) 50%, rgba(0,0,0,0.55) 72%, black 100%)";

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      aria-hidden="true"
      style={{ maskImage: maskGrad, WebkitMaskImage: maskGrad }}
    >
      <style>{`
        @keyframes orbit{to{transform:rotate(1turn)}}
        @media(prefers-reduced-motion:reduce){
          .ring-orbit,.logo-counter{animation-play-state:paused!important}
        }
      `}</style>

      <div className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2">
        {rings.map((ring, ri) => {
          const paused = hoveredRing === ri;
          return (
            <div key={ri}>
              <div
                className="absolute left-1/2 top-1/2 rounded-full border border-foreground/[0.04]"
                style={{
                  width: ring.r * 2,
                  height: ring.r * 2,
                  marginLeft: -ring.r,
                  marginTop: -ring.r,
                }}
              />

              <div
                className="ring-orbit absolute left-1/2 top-1/2"
                style={{
                  width: ring.r * 2,
                  height: ring.r * 2,
                  marginLeft: -ring.r,
                  marginTop: -ring.r,
                  animation: `orbit ${ring.dur}s linear infinite${ring.dir === -1 ? " reverse" : ""}`,
                  animationPlayState: paused ? "paused" : "running",
                  willChange: "transform",
                }}
              >
                {ring.logos.map((logo, li) => {
                  const angleDeg = (360 / ring.logos.length) * li;
                  const rad = (angleDeg * Math.PI) / 180;
                  const x = Math.cos(rad) * ring.r;
                  const y = Math.sin(rad) * ring.r;
                  const isHovered = hoveredSlug === logo.slug;
                  const product = productBySlug.get(logo.slug);

                  return (
                    <div
                      key={logo.slug}
                      className="absolute"
                      style={{
                        left: `calc(50% + ${x}px)`,
                        top: `calc(50% + ${y}px)`,
                        width: tile,
                        height: tile,
                        marginLeft: -tile / 2,
                        marginTop: -tile / 2,
                        zIndex: isHovered ? 50 : 1,
                      }}
                      onMouseEnter={() => {
                        setHoveredRing(ri);
                        setHoveredSlug(logo.slug);
                      }}
                      onMouseLeave={() => {
                        setHoveredRing(null);
                        setHoveredSlug(null);
                      }}
                    >
                      <div
                        className="logo-counter h-full w-full"
                        style={{
                          animation: `orbit ${ring.dur}s linear infinite${ring.dir === 1 ? " reverse" : ""}`,
                          animationPlayState: paused ? "paused" : "running",
                          willChange: "transform",
                        }}
                      >
                        <button
                          onClick={() => handleClick(logo.slug)}
                          className="group/logo relative block h-full w-full"
                          style={{
                            transform: isHovered ? "scale(1.35)" : "scale(1)",
                            transition: "transform 0.2s ease-out",
                          }}
                          aria-label={`Add ${logo.name} to cart`}
                        >
                          <RingLogo slug={logo.slug} name={logo.name} size={tile} />
                          {isHovered && product && (
                            <div className="absolute left-1/2 -translate-x-1/2 -top-12 whitespace-nowrap rounded-lg bg-card px-3 py-1.5 text-xs font-medium shadow-lg ring-1 ring-border">
                              <span className="text-foreground">{logo.name}</span>
                              <span className="ml-1.5 text-brand-400">{formatPaise(product.pricePaise, { compact: true })}</span>
                            </div>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RingLogo({
  slug,
  name,
  size,
}: {
  slug: string;
  name: string;
  size: number;
}) {
  const g = brandGlyphs[slug];
  const iconSz = Math.round(size * 0.55);

  if (g) {
    return (
      <div
        className="grid place-items-center rounded-xl bg-foreground/[0.08] shadow-lg ring-1 ring-foreground/[0.1] transition-shadow group-hover/logo:shadow-glow"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 24 24"
          width={iconSz}
          height={iconSz}
          fill={g.hex}
          opacity={0.85}
        >
          <path d={g.path} />
        </svg>
      </div>
    );
  }

  const m = MONO[slug];
  const label = m?.label ?? name.slice(0, 2);
  return (
    <div
      className="grid place-items-center rounded-xl font-bold text-foreground/70 shadow-lg ring-1 ring-foreground/[0.1] transition-shadow group-hover/logo:shadow-glow"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.32,
        background: m
          ? `linear-gradient(135deg, ${m.from}55, ${m.to}55)`
          : "hsl(var(--foreground) / 0.07)",
      }}
    >
      {label}
    </div>
  );
}
