"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, animate, type AnimationPlaybackControls } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { DynamicIcon } from "./DynamicIcon";
import type { Category } from "@/lib/types";

// Tuning constants — deliberately conservative so smartphone flicks feel
// controlled rather than spinning off wildly.
const DRAG_SENSITIVITY = 0.26; // degrees of rotation per px dragged
const MAX_FLICK_STEPS = 2; // a single flick advances at most this many cards
const MOMENTUM_MS = 90; // how far ahead we project release velocity

/**
 * Draggable 3D category ring.
 *
 * Fixes over the naive version:
 *  - `backfaceVisibility: hidden` hides cards once they rotate past 90°, so
 *    back-facing cards never render as mirrored/reversed text.
 *  - The transform is bound directly to a single motion value (1:1 drag, no
 *    laggy double-spring), and release velocity is clamped to a couple of
 *    steps — so fast swipes no longer send the ring spinning.
 *  - Smaller footprint (compact radius + card size).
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
  // Compact ring: radius large enough that neighbours don't overlap the face.
  const radius = Math.round(150 + count * 9);

  const rotation = useMotionValue(0);
  const [active, setActive] = useState(0);

  const draggingRef = useRef(false);
  const startRef = useRef({ x: 0, rot: 0 });
  const samplesRef = useRef<{ t: number; x: number }[]>([]);
  const animRef = useRef<AnimationPlaybackControls | null>(null);

  const stopAnim = () => {
    animRef.current?.stop();
    animRef.current = null;
  };

  const settleTo = (index: number, withMomentum = false) => {
    const normalized = ((index % count) + count) % count;
    // Choose the target rotation closest to the current value so we never
    // sweep the long way around.
    const current = rotation.get();
    const base = -normalized * anglePer;
    const k = Math.round((current - base) / 360);
    const target = base + k * 360;

    stopAnim();
    animRef.current = animate(rotation, target, {
      type: "spring",
      stiffness: withMomentum ? 120 : 160,
      damping: 22,
    });
    setActive(normalized);
    onSelect?.(categories[normalized].slug);
  };

  // Sync when the parent changes the active slug (e.g. via filter chips).
  useEffect(() => {
    if (!activeSlug) return;
    const idx = categories.findIndex((c) => c.slug === activeSlug);
    if (idx >= 0 && idx !== active) settleTo(idx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSlug]);

  const onPointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    stopAnim();
    startRef.current = { x: e.clientX, rot: rotation.get() };
    samplesRef.current = [{ t: performance.now(), x: e.clientX }];
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - startRef.current.x;
    rotation.set(startRef.current.rot + dx * DRAG_SENSITIVITY);
    const s = samplesRef.current;
    s.push({ t: performance.now(), x: e.clientX });
    if (s.length > 6) s.shift();
  };

  const onPointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;

    // Estimate release velocity (px/ms) from the last few samples.
    const s = samplesRef.current;
    let velDegPerMs = 0;
    if (s.length >= 2) {
      const a = s[0];
      const b = s[s.length - 1];
      const dt = Math.max(1, b.t - a.t);
      velDegPerMs = ((b.x - a.x) / dt) * DRAG_SENSITIVITY;
    }

    const projected = rotation.get() + velDegPerMs * MOMENTUM_MS;
    let targetIndex = Math.round(-projected / anglePer);

    // Clamp so one flick can't jump more than MAX_FLICK_STEPS cards.
    const currentIndex = Math.round(-rotation.get() / anglePer);
    const delta = Math.max(-MAX_FLICK_STEPS, Math.min(MAX_FLICK_STEPS, targetIndex - currentIndex));
    targetIndex = currentIndex + delta;

    settleTo(targetIndex, true);
  };

  return (
    <div className="relative flex flex-col items-center gap-5">
      <div
        className="relative h-[210px] w-full max-w-md overflow-hidden cursor-grab select-none active:cursor-grabbing [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
        style={{ perspective: 1000, touchAction: "pan-y" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        role="listbox"
        aria-label="Product categories"
      >
        <motion.div
          className="absolute left-1/2 top-1/2 h-0 w-0"
          style={{ transformStyle: "preserve-3d", rotateY: rotation }}
        >
          {categories.map((cat, i) => {
            const isActive = i === active;
            return (
              <motion.button
                key={cat.id}
                type="button"
                aria-selected={isActive}
                role="option"
                onClick={() => settleTo(i)}
                className={cn(
                  "absolute left-1/2 top-1/2 flex h-44 w-36 flex-col items-center justify-center gap-3 rounded-3xl border p-4 text-center backdrop-blur-xl transition-colors",
                  isActive
                    ? "border-brand-400/60 bg-foreground/[0.07] shadow-glow"
                    : "border-border bg-foreground/[0.03]"
                )}
                style={{
                  // Center on the ring origin, then place around the cylinder.
                  transform: `translate(-50%, -50%) rotateY(${i * anglePer}deg) translateZ(${radius}px)`,
                  // Hides the card entirely once it faces away → no mirrored text.
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                }}
              >
                <span
                  className={cn(
                    "flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg",
                    cat.accent
                  )}
                >
                  <DynamicIcon name={cat.icon} className="h-7 w-7" />
                </span>
                <span className="font-display text-sm font-semibold leading-tight">
                  {cat.name}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="cat-active-dot"
                    className="h-1.5 w-7 rounded-full bg-gradient-to-r from-brand-400 to-violetx-500"
                  />
                )}
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Previous category"
          onClick={() => settleTo(active - 1)}
          className="grid h-10 w-10 place-items-center rounded-full border border-border bg-foreground/[0.04] transition-colors hover:bg-foreground/[0.09]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-1.5">
          {categories.map((c, i) => (
            <button
              key={c.id}
              aria-label={`Go to ${c.name}`}
              onClick={() => settleTo(i)}
              className={cn(
                "h-2 rounded-full transition-all",
                i === active ? "w-6 bg-brand-400" : "w-2 bg-foreground/20 hover:bg-foreground/40"
              )}
            />
          ))}
        </div>

        <button
          type="button"
          aria-label="Next category"
          onClick={() => settleTo(active + 1)}
          className="grid h-10 w-10 place-items-center rounded-full border border-border bg-foreground/[0.04] transition-colors hover:bg-foreground/[0.09]"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
