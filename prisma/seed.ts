// Seed Supabase/PostgreSQL with the Tetra catalog.
// Run with: npm run db:seed   (after `npm run db:push`)

import { PrismaClient } from "@prisma/client";
import { categories, products, sampleBuyers } from "../src/lib/catalog";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Tetra Digital Services...");

  // Categories (idempotent upsert by slug).
  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, icon: c.icon, accent: c.accent, order: c.order },
      create: { id: c.id, name: c.name, slug: c.slug, icon: c.icon, accent: c.accent, order: c.order },
    });
  }
  console.log(`  ✓ ${categories.length} categories`);

  // Products (idempotent upsert by slug).
  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        description: p.description,
        pricePaise: p.pricePaise,
        mrpPaise: p.mrpPaise ?? null,
        duration: p.duration,
        imageUrl: p.imageUrl,
        badge: p.badge ?? null,
        featured: p.featured,
        categoryId: p.categoryId,
      },
      create: {
        id: p.id,
        name: p.name,
        slug: p.slug,
        description: p.description,
        pricePaise: p.pricePaise,
        mrpPaise: p.mrpPaise ?? null,
        duration: p.duration,
        imageUrl: p.imageUrl,
        badge: p.badge ?? null,
        featured: p.featured,
        categoryId: p.categoryId,
      },
    });
  }
  console.log(`  ✓ ${products.length} products`);

  // Fresh delivery proofs for the ticker.
  await prisma.deliveryProof.deleteMany({});
  const featured = products.filter((p) => p.featured || p.badge);
  const now = Date.now();
  await prisma.deliveryProof.createMany({
    data: Array.from({ length: 14 }).map((_, i) => {
      const buyer = sampleBuyers[i % sampleBuyers.length];
      const product = featured[i % featured.length];
      return {
        productName: product.name,
        buyerName: buyer.buyerName,
        city: buyer.city,
        createdAt: new Date(now - i * 1000 * 60 * 6),
      };
    }),
  });
  console.log("  ✓ delivery proofs");

  console.log("✅ Seed complete.");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
