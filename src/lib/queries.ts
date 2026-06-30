// ----------------------------------------------------------------------------
// Server-side data access. Prefers Prisma/Supabase; falls back to the static
// seed catalog so the storefront renders before a DB is provisioned.
// ----------------------------------------------------------------------------

import "server-only";
import { prisma } from "./prisma";
import {
  categories as seedCategories,
  products as seedProducts,
  syntheticDeliveryProofs,
} from "./catalog";
import type { Category, Product, DeliveryProof } from "./types";

let warnedOnce = false;
function warnFallback(scope: string, err: unknown) {
  if (!warnedOnce) {
    warnedOnce = true;
    console.warn(
      `[tetra] DB unavailable (${scope}); serving seed catalog. ` +
        `Set DATABASE_URL and run \`npm run db:push && npm run db:seed\`. ` +
        `(${err instanceof Error ? err.message : String(err)})`
    );
  }
}

function dbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export async function getCategories(): Promise<Category[]> {
  if (dbConfigured()) {
    try {
      const rows = await prisma.category.findMany({ orderBy: { order: "asc" } });
      if (rows.length) return rows;
    } catch (err) {
      warnFallback("categories", err);
    }
  }
  return [...seedCategories].sort((a, b) => a.order - b.order);
}

export async function getProducts(opts?: {
  categorySlug?: string;
  featuredOnly?: boolean;
}): Promise<Product[]> {
  if (dbConfigured()) {
    try {
      const rows = await prisma.product.findMany({
        where: {
          active: true,
          ...(opts?.featuredOnly ? { featured: true } : {}),
          ...(opts?.categorySlug ? { category: { slug: opts.categorySlug } } : {}),
        },
        include: { category: { select: { slug: true } } },
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      });
      if (rows.length) {
        return rows.map((r) => ({ ...r, categorySlug: r.category.slug }));
      }
    } catch (err) {
      warnFallback("products", err);
    }
  }

  let list: Product[] = seedProducts.map((p) => ({
    ...p,
    currency: "INR",
    active: true,
    stock: 999,
  }));
  if (opts?.featuredOnly) list = list.filter((p) => p.featured);
  if (opts?.categorySlug) list = list.filter((p) => p.categorySlug === opts.categorySlug);
  return list;
}

export async function getDeliveryProofs(limit = 12): Promise<DeliveryProof[]> {
  if (dbConfigured()) {
    try {
      const rows = await prisma.deliveryProof.findMany({
        orderBy: { createdAt: "desc" },
        take: limit,
      });
      if (rows.length) {
        return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
      }
    } catch (err) {
      warnFallback("delivery-proofs", err);
    }
  }
  return syntheticDeliveryProofs(limit);
}
