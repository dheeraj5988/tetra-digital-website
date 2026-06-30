"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartLine, Product } from "@/lib/types";
import { calculateTotals, type CartTotals } from "@/lib/whatsapp";

interface CartState {
  lines: CartLine[];
  isOpen: boolean;

  // drawer
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;

  // mutations
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  increment: (productId: string) => void;
  decrement: (productId: string) => void;
  clear: () => void;

  // derived (computed on demand to stay deterministic)
  totals: () => CartTotals;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      addItem: (product, quantity = 1) =>
        set((state) => {
          const existing = state.lines.find((l) => l.productId === product.id);
          if (existing) {
            return {
              isOpen: true,
              lines: state.lines.map((l) =>
                l.productId === product.id
                  ? { ...l, quantity: l.quantity + quantity }
                  : l
              ),
            };
          }
          const line: CartLine = {
            productId: product.id,
            name: product.name,
            slug: product.slug,
            duration: product.duration,
            pricePaise: product.pricePaise,
            imageUrl: product.imageUrl,
            quantity,
          };
          return { isOpen: true, lines: [...state.lines, line] };
        }),

      removeItem: (productId) =>
        set((state) => ({
          lines: state.lines.filter((l) => l.productId !== productId),
        })),

      setQuantity: (productId, quantity) =>
        set((state) => ({
          lines:
            quantity <= 0
              ? state.lines.filter((l) => l.productId !== productId)
              : state.lines.map((l) =>
                  l.productId === productId ? { ...l, quantity } : l
                ),
        })),

      increment: (productId) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            l.productId === productId ? { ...l, quantity: l.quantity + 1 } : l
          ),
        })),

      decrement: (productId) =>
        set((state) => ({
          lines: state.lines
            .map((l) =>
              l.productId === productId ? { ...l, quantity: l.quantity - 1 } : l
            )
            .filter((l) => l.quantity > 0),
        })),

      clear: () => set({ lines: [] }),

      totals: () => calculateTotals(get().lines),
    }),
    {
      name: "tetra-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Only persist the cart contents, not the transient drawer open state.
      partialize: (state) => ({ lines: state.lines }),
    }
  )
);

/** Convenience selector: total item count (sum of quantities). */
export const selectItemCount = (s: CartState) =>
  s.lines.reduce((n, l) => n + l.quantity, 0);
