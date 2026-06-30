"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X, MessageCircle } from "lucide-react";
import { useCart } from "@/store/cart";
import { buildWhatsAppCheckoutUrl, calculateTotals } from "@/lib/whatsapp";
import { formatPaise, generateOrderReference } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

export function CartDrawer() {
  const { lines, isOpen, closeCart, increment, decrement, removeItem, clear } = useCart();
  const [name, setName] = useState("");
  const [note, setNote] = useState("");

  const totals = useMemo(() => calculateTotals(lines), [lines]);

  const handleCheckout = () => {
    if (!lines.length) return;
    const reference = generateOrderReference();
    const url = buildWhatsAppCheckoutUrl(lines, {
      reference,
      customerName: name.trim() || undefined,
      note: note.trim() || undefined,
    });

    // Best-effort: record the order server-side. Never blocks checkout.
    void fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference, customerName: name.trim(), lines, whatsappUrl: url }),
    }).catch(() => {});

    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            aria-hidden="true"
          />

          {/* Panel */}
          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-card/95 backdrop-blur-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
          >
            <header className="flex items-center justify-between border-b border-white/10 p-5">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-brand-300" />
                <h2 className="font-display text-lg font-semibold">Your Cart</h2>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-muted-foreground">
                  {totals.itemCount}
                </span>
              </div>
              <button
                onClick={closeCart}
                aria-label="Close cart"
                className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5">
              {lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-muted-foreground">
                  <ShoppingBag className="h-12 w-12 opacity-30" />
                  <p className="font-medium">Your cart is empty</p>
                  <p className="text-sm">Add a subscription to get started.</p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {lines.map((line) => (
                    <li
                      key={line.productId}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3"
                    >
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-400/30 to-violetx-500/30 text-sm font-bold text-white">
                        {line.name.slice(0, 1)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{line.name}</p>
                        <p className="text-xs text-muted-foreground">{line.duration}</p>
                        <p className="text-sm font-medium text-brand-200">
                          {formatPaise(line.pricePaise)}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <button
                          onClick={() => removeItem(line.productId)}
                          aria-label={`Remove ${line.name}`}
                          className="text-muted-foreground transition-colors hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <div className="flex items-center gap-1 rounded-lg border border-white/10">
                          <button
                            onClick={() => decrement(line.productId)}
                            aria-label="Decrease quantity"
                            className="grid h-7 w-7 place-items-center rounded-l-lg hover:bg-white/10"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm tabular-nums">
                            {line.quantity}
                          </span>
                          <button
                            onClick={() => increment(line.productId)}
                            aria-label="Increase quantity"
                            className="grid h-7 w-7 place-items-center rounded-r-lg hover:bg-white/10"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Checkout */}
            {lines.length > 0 && (
              <div className="space-y-4 border-t border-white/10 p-5">
                <div className="grid grid-cols-1 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="cart-name">Your name (optional)</Label>
                    <Input
                      id="cart-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ankita Sharma"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cart-note">Note (optional)</Label>
                    <Textarea
                      id="cart-note"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Any specific requirement?"
                      className="min-h-[60px]"
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-1 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{formatPaise(totals.subtotalPaise)}</span>
                  </div>
                  <div className="flex justify-between text-base font-semibold">
                    <span>Total</span>
                    <span className="text-gradient">{formatPaise(totals.totalPaise)}</span>
                  </div>
                </div>

                <Button variant="whatsapp" size="lg" className="w-full" onClick={handleCheckout}>
                  <MessageCircle className="h-5 w-5" />
                  Checkout on WhatsApp
                </Button>
                <button
                  onClick={clear}
                  className="w-full text-center text-xs text-muted-foreground transition-colors hover:text-red-400"
                >
                  Clear cart
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
