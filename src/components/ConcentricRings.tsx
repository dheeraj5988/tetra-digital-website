"use client";

import { useState, useEffect } from "react";
import { brandGlyphs } from "@/lib/brands.generated";
import { products } from "@/lib/catalog";

const MONO: Record<string, { label: string; from: string; to: string }> = {
  "jiohotstar-super": { label: "JH", from: "#38bdf8", to: "#4338ca" },
  "zee5-premium": { label: "Z5", from: "#e879f9", to: "#7e22ce" },
  "microsoft-365-family": { label: "365", from: "#38bdf8", to: "#1d4ed8" },
  "xbox-game-pass-ultimate": { label: "Xb", from: "#4ade80", to: "#059669" },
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
];

const MOBILE: RingDef[] = [
  { r: 130, n: 3, dur: 45, dir: 1 },
  { r: 195, n: 4, dur: 56, dir: -1 },
  { r: 260, n: 5, dur: 70, dir: 1 },
  { r: 330, n: 5, dur: 86, dir: -1 },
  { r: 400, n: 5, dur: 102, dir: 1 },
];

const allLogos = products.map((p) => ({ slug: p.slug, name: p.name }));

function buildRings(defs: RingDef[]) {
  let idx = 0;
  return defs.map((ring) => {
    const logos: { slug: string; name: string }[] = [];
    for (let i = 0; i < ring.n && idx < allLogos.length; i++, idx++) {
      logos.push(allLogos[idx]);
    }
    return { ...ring, logos };
  });
}

export function ConcentricRings() {
  const [mounted, setMounted] = useState(false);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    setMobile(mq.matches);
    setMounted(true);
    const h = (e: MediaQueryListEvent) => setMobile(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);

  if (!mounted) return null;

  const rings = buildRings(mobile ? MOBILE : DESKTOP);
  const tile = mobile ? 36 : 46;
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
        {rings.map((ring, ri) => (
          <div key={ri}>
            <div
              className="absolute left-1/2 top-1/2 rounded-full border border-white/[0.04]"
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
                willChange: "transform",
              }}
            >
              {ring.logos.map((logo, li) => {
                const angleDeg = (360 / ring.logos.length) * li;
                const rad = (angleDeg * Math.PI) / 180;
                const x = Math.cos(rad) * ring.r;
                const y = Math.sin(rad) * ring.r;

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
                    }}
                  >
                    <div
                      className="logo-counter h-full w-full"
                      style={{
                        animation: `orbit ${ring.dur}s linear infinite${ring.dir === 1 ? " reverse" : ""}`,
                        willChange: "transform",
                      }}
                    >
                      <RingLogo slug={logo.slug} name={logo.name} size={tile} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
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
        className="grid place-items-center rounded-xl bg-white/[0.08] shadow-lg ring-1 ring-white/[0.1]"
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
      className="grid place-items-center rounded-xl font-bold text-white/70 shadow-lg ring-1 ring-white/[0.1]"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.32,
        background: m
          ? `linear-gradient(135deg, ${m.from}55, ${m.to}55)`
          : "rgba(255,255,255,0.07)",
      }}
    >
      {label}
    </div>
  );
}
