"use client";

import { motion } from "framer-motion";
import { Check, Plus, Zap } from "lucide-react";
import { useCart } from "@/store/cart";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPaise, discountPercent } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const addItem = useCart((s) => s.addItem);
  const [added, setAdded] = useState(false);
  const off = discountPercent(product.pricePaise, product.mrpPaise);

  const handleAdd = () => {
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -4 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-card p-5 transition-shadow hover:shadow-glow-violet"
    >
      {/* gradient sheen */}
      <div className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-brand-400/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

      <div className="mb-4 flex items-start justify-between">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-400/25 to-violetx-500/25 text-lg font-bold text-white">
          {product.name.slice(0, 1)}
        </div>
        <div className="flex flex-col items-end gap-1.5">
          {product.badge && <Badge variant="accent">{product.badge}</Badge>}
          {off > 0 && <Badge variant="success">{off}% OFF</Badge>}
        </div>
      </div>

      <h3 className="font-display text-base font-semibold leading-tight">{product.name}</h3>
      <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted-foreground">
        {product.description}
      </p>

      <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Zap className="h-3.5 w-3.5 text-brand-300" />
        Instant delivery · {product.duration}
      </div>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-bold text-gradient">
              {formatPaise(product.pricePaise, { compact: true })}
            </span>
            {product.mrpPaise && product.mrpPaise > product.pricePaise && (
              <span className="text-sm text-muted-foreground line-through">
                {formatPaise(product.mrpPaise, { compact: true })}
              </span>
            )}
          </div>
        </div>
        <Button
          size="sm"
          onClick={handleAdd}
          aria-label={`Add ${product.name} to cart`}
          className="min-w-[92px]"
        >
          {added ? (
            <>
              <Check className="h-4 w-4" /> Added
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" /> Add
            </>
          )}
        </Button>
      </div>
    </motion.article>
  );
}
