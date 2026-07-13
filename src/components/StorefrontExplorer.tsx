"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { CategoryCarousel3D } from "./CategoryCarousel3D";
import { ProductCard } from "./ProductCard";
import { cn, discountPercent } from "@/lib/utils";
import type { Category, Product } from "@/lib/types";

type SortKey = "popular" | "price-asc" | "price-desc" | "discount";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "popular", label: "Most popular" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "discount", label: "Biggest discount" },
];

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
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("popular");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchesCat = activeSlug === "all" || p.categorySlug === activeSlug;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    list = [...list].sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.pricePaise - b.pricePaise;
        case "price-desc":
          return b.pricePaise - a.pricePaise;
        case "discount":
          return (
            discountPercent(b.pricePaise, b.mrpPaise) -
            discountPercent(a.pricePaise, a.mrpPaise)
          );
        default: // popular: featured first, then cheaper
          return Number(b.featured) - Number(a.featured) || a.pricePaise - b.pricePaise;
      }
    });
    return list;
  }, [activeSlug, products, query, sort]);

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

        {/* Search + sort */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Netflix, ChatGPT, Canva…"
              aria-label="Search products"
              className="h-11 w-full rounded-xl border border-border bg-foreground/[0.03] pl-10 pr-9 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="relative flex items-center gap-2 rounded-xl border border-border bg-foreground/[0.03] pl-3 pr-1 sm:w-56">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-muted-foreground" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="Sort products"
              className="h-11 w-full cursor-pointer appearance-none bg-transparent pr-2 text-sm outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key} className="bg-background">
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category chips (horizontal-scroll on mobile) */}
        <div className="mt-4 flex snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:justify-center sm:overflow-visible">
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

        <p className="mt-4 text-center text-sm text-muted-foreground" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "subscription" : "subscriptions"}
          {query ? ` matching “${query}”` : ""}
        </p>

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
        "snap-start shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-brand-400/60 bg-brand-400/15 text-brand-700 dark:text-brand-100"
          : "border-border bg-foreground/[0.03] text-foreground/70 hover:bg-foreground/[0.07]"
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
