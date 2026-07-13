"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, MapPin } from "lucide-react";
import type { DeliveryProof } from "@/lib/types";

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.round(diff / 60000));
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  return `${Math.round(hrs / 24)} d ago`;
}

/**
 * Live "recent delivery proofs" ticker.
 * Two presentations:
 *  - `marquee` (default): an infinite horizontal scroll of proof chips.
 *  - a rotating single toast handled by <DeliveryToast/> below.
 */
export function DeliveryTicker({ proofs }: { proofs: DeliveryProof[] }) {
  if (!proofs.length) return null;
  // Duplicate the list so the -50% marquee keyframe loops seamlessly.
  const loop = [...proofs, ...proofs];

  return (
    <div className="relative w-full overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div className="flex w-max animate-marquee gap-3 hover:[animation-play-state:paused]">
        {loop.map((p, i) => (
          <div
            key={`${p.id}-${i}`}
            className="flex items-center gap-2 whitespace-nowrap rounded-full border border-border bg-foreground/[0.04] px-4 py-2 text-sm"
          >
            <BadgeCheck className="h-4 w-4 text-emerald-400" />
            <span className="font-medium text-foreground/90">{p.buyerName}</span>
            <span className="text-muted-foreground">bought</span>
            <span className="font-semibold text-brand-200">{p.productName}</span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" /> {p.city} · {timeAgo(p.createdAt)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Floating, auto-rotating delivery toast (bottom-left) using Framer Motion
 * enter/exit transitions — the "live updating" social-proof popups.
 */
export function DeliveryToast({ proofs }: { proofs: DeliveryProof[] }) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!proofs.length) return;
    let mounted = true;
    const show = () => mounted && setVisible(true);
    const hide = () => mounted && setVisible(false);

    const first = setTimeout(show, 2500);
    const cycle = setInterval(() => {
      hide();
      setTimeout(() => {
        if (!mounted) return;
        setIndex((i) => (i + 1) % proofs.length);
        show();
      }, 600);
    }, 6000);

    return () => {
      mounted = false;
      clearTimeout(first);
      clearInterval(cycle);
    };
  }, [proofs.length]);

  if (!proofs.length) return null;
  const p = proofs[index];

  return (
    <div className="pointer-events-none fixed bottom-5 left-5 z-40 hidden sm:block">
      <AnimatePresence mode="wait">
        {visible && (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 200, damping: 22 }}
            className="pointer-events-auto flex max-w-xs items-center gap-3 rounded-2xl border border-border bg-card/90 p-3 pr-4 shadow-glow backdrop-blur-xl"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/15">
              <BadgeCheck className="h-5 w-5 text-emerald-400" />
            </span>
            <div className="text-sm leading-tight">
              <p className="font-semibold text-foreground/95">
                {p.buyerName} · {p.city}
              </p>
              <p className="text-muted-foreground">
                just received <span className="text-brand-200">{p.productName}</span>
              </p>
              <p className="text-[11px] text-muted-foreground/70">{timeAgo(p.createdAt)} · verified</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
