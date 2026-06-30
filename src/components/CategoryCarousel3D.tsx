"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, animate } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { DynamicIcon } from "./DynamicIcon";
import type { Category } from "@/lib/types";

/**
 * Draggable 3D category ring.
 * Cards are arranged around a cylinder; dragging horizontally (or using the
 * arrows) rotates the ring. The active (front-facing) card is highlighted and
 * reported via `onSelect`.
 */
export function CategoryCarousel3D({
  categories,
  onSelect,
  activeSlug,
}: {
  categories: Category[];
  onSelect?: (slug: string) => void;
  activeSlug?: string;
}) {
  const count = Math.max(categories.length, 1);
  const anglePer = 360 / count;
  const radius = Math.round(220 + count * 14); // scale ring to item count

  // rotation in degrees
  const rotation = useMotionValue(0);
  const smooth = useSpring(rotation, { stiffness: 80, damping: 18, mass: 0.6 });
  const [active, setActive] = useState(0);
  const draggingRef = useRef(false);
  const startRef = useRef({ x: 0, rot: 0 });

  const goTo = (index: number) => {
    const normalized = ((index % count) + count) % count;
    // Rotate so the chosen card faces front (negative because we offset cards by +angle).
    const target = -normalized * anglePer;
    animate(rotation, target, { type: "spring", stiffness: 90, damping: 18 });
    setActive(normalized);
    onSelect?.(categories[normalized].slug);
  };

  // Keep `active` in sync if parent changes the selected slug.
  useEffect(() => {
    if (!activeSlug) return;
    const idx = categories.findIndex((c) => c.slug === activeSlug);
    if (idx >= 0 && idx !== active) goTo(idx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSlug]);

  const snap = () => {
    const current = rotation.get();
    const index = Math.round(-current / anglePer);
    goTo(index);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    startRef.current = { x: e.clientX, rot: rotation.get() };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - startRef.current.x;
    rotation.set(startRef.current.rot + dx * 0.35); // drag sensitivity
  };
  const onPointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    snap();
  };

  return (
    <div className="relative flex flex-col items-center gap-6">
      <div
        className="relative h-[260px] w-full max-w-3xl cursor-grab touch-none select-none active:cursor-grabbing"
        style={{ perspective: 1200 }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        role="listbox"
        aria-label="Product categories"
      >
        <motion.div
          className="absolute left-1/2 top-1/2 h-0 w-0"
          style={{
            transformStyle: "preserve-3d",
            rotateY: smooth,
          }}
        >
          {categories.map((cat, i) => {
            const isActive = i === active;
            return (
              <motion.button
                key={cat.id}
                type="button"
                aria-selected={isActive}
                role="option"
                onClick={() => goTo(i)}
                className={cn(
                  "absolute -left-24 -top-28 flex h-56 w-48 flex-col items-center justify-center gap-4 rounded-3xl border p-6 text-center backdrop-blur-xl transition-colors",
                  isActive
                    ? "border-brand-400/60 bg-white/[0.07] shadow-glow"
                    : "border-white/10 bg-white/[0.03]"
                )}
                style={{
                  transform: `rotateY(${i * anglePer}deg) translateZ(${radius}px)`,
                }}
              >
                <span
                  className={cn(
                    "flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg",
                    cat.accent
                  )}
                >
                  <DynamicIcon name={cat.icon} className="h-8 w-8" />
                </span>
                <span className="font-display text-base font-semibold leading-tight">
                  {cat.name}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="cat-active-dot"
                    className="h-1.5 w-8 rounded-full bg-gradient-to-r from-brand-400 to-violetx-500"
                  />
                )}
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Previous category"
          onClick={() => goTo(active - 1)}
          className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/[0.04] transition-colors hover:bg-white/[0.09]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-1.5">
          {categories.map((c, i) => (
            <button
              key={c.id}
              aria-label={`Go to ${c.name}`}
              onClick={() => goTo(i)}
              className={cn(
                "h-2 rounded-full transition-all",
                i === active ? "w-6 bg-brand-400" : "w-2 bg-white/20 hover:bg-white/40"
              )}
            />
          ))}
        </div>

        <button
          type="button"
          aria-label="Next category"
          onClick={() => goTo(active + 1)}
          className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/[0.04] transition-colors hover:bg-white/[0.09]"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
