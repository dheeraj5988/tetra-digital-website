"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CategoryCarousel3D } from "./CategoryCarousel3D";
import { ProductCard } from "./ProductCard";
import { cn } from "@/lib/utils";
import type { Category, Product } from "@/lib/types";

/**
 * Client-side explorer that wires the draggable 3D category ring to a
 * filterable product grid. Receives fully-resolved data from the server page.
 */
export function StorefrontExplorer({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const [activeSlug, setActiveSlug] = useState<string>("all");

  const filtered = useMemo(() => {
    if (activeSlug === "all") return products;
    return products.filter((p) => p.categorySlug === activeSlug);
  }, [activeSlug, products]);

  return (
    <>
      {/* 3D category ring */}
      <section id="categories" className="container scroll-mt-20 py-16">
        <SectionHeading
          eyebrow="Browse by category"
          title="Spin the ring, pick your vibe"
          subtitle="Drag the carousel or use the arrows to explore each category in 3D."
        />
        <div className="mt-10">
          <CategoryCarousel3D
            categories={categories}
            activeSlug={activeSlug === "all" ? undefined : activeSlug}
            onSelect={(slug) => setActiveSlug(slug)}
          />
        </div>
      </section>

      {/* Catalog with quick filters */}
      <section id="catalog" className="container scroll-mt-20 py-12">
        <SectionHeading
          eyebrow="The catalog"
          title="Hand-picked premium subscriptions"
          subtitle="Every order is delivered instantly and verified before handover."
        />

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <FilterChip
            label="All"
            active={activeSlug === "all"}
            onClick={() => setActiveSlug("all")}
          />
          {categories.map((c) => (
            <FilterChip
              key={c.id}
              label={c.name}
              active={activeSlug === c.slug}
              onClick={() => setActiveSlug(c.slug)}
            />
          ))}
        </div>

        <motion.div layout className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((product) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <p className="mt-12 text-center text-muted-foreground">
            No products in this category yet.
          </p>
        )}
      </section>
    </>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-brand-400/60 bg-brand-400/15 text-brand-100"
          : "border-white/10 bg-white/[0.03] text-foreground/70 hover:bg-white/[0.07]"
      )}
    >
      {label}
    </button>
  );
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-muted-foreground">{subtitle}</p>
    </div>
  );
}
