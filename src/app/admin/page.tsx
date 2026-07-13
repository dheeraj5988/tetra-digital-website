import { prisma } from "@/lib/prisma";
import { formatPaise } from "@/lib/utils";
import { categories as seedCategories, products as seedProducts } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Boxes, Package, Tag, Trash2, Plus, Users, MessageCircle } from "lucide-react";
import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  toggleProductActive,
} from "./actions";

export const dynamic = "force-dynamic";

interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  pricePaise: number;
  mrpPaise: number | null;
  duration: string;
  badge: string | null;
  featured: boolean;
  active: boolean;
  categoryId: string;
  categoryName: string;
}
interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
  productCount: number;
}
interface AdminLead {
  id: string;
  phone: string;
  interest: string;
  status: string;
  createdAt: string;
}

async function loadAdminData(): Promise<{
  dbReady: boolean;
  categories: AdminCategory[];
  products: AdminProduct[];
  leads: AdminLead[];
}> {
  if (process.env.DATABASE_URL) {
    try {
      const [cats, prods, leadRows] = await Promise.all([
        prisma.category.findMany({
          orderBy: { order: "asc" },
          include: { _count: { select: { products: true } } },
        }),
        prisma.product.findMany({
          orderBy: { createdAt: "desc" },
          include: { category: { select: { name: true } } },
        }),
        prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
      ]);
      return {
        dbReady: true,
        leads: leadRows.map((l) => ({
          id: l.id,
          phone: l.phone,
          interest: l.interest,
          status: l.status,
          createdAt: l.createdAt.toISOString(),
        })),
        categories: cats.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          icon: c.icon,
          productCount: c._count.products,
        })),
        products: prods.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          pricePaise: p.pricePaise,
          mrpPaise: p.mrpPaise,
          duration: p.duration,
          badge: p.badge,
          featured: p.featured,
          active: p.active,
          categoryId: p.categoryId,
          categoryName: p.category.name,
        })),
      };
    } catch {
      // fall through to seed preview
    }
  }

  // DB-less preview using the seed catalog (read-only — mutations will error).
  return {
    dbReady: false,
    leads: [],
    categories: seedCategories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      icon: c.icon,
      productCount: seedProducts.filter((p) => p.categoryId === c.id).length,
    })),
    products: seedProducts.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      pricePaise: p.pricePaise,
      mrpPaise: p.mrpPaise ?? null,
      duration: p.duration,
      badge: p.badge ?? null,
      featured: p.featured,
      active: true,
      categoryId: p.categoryId,
      categoryName: seedCategories.find((c) => c.id === p.categoryId)?.name ?? "—",
    })),
  };
}

export default async function AdminDashboard() {
  const { dbReady, categories, products, leads } = await loadAdminData();
  const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919772880079";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Manage categories and products. Changes publish instantly via Server Actions.
        </p>
      </div>

      {!dbReady && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <p className="font-semibold text-amber-200">Database not connected — preview mode</p>
            <p className="text-amber-100/80">
              You&apos;re viewing the seed catalog. Set <code>DATABASE_URL</code> /{" "}
              <code>DIRECT_URL</code>, then run <code>npm run db:push &amp;&amp; npm run db:seed</code>.
              Create/update/delete actions require a live database.
            </p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard icon={<Package className="h-5 w-5" />} label="Products" value={products.length} />
        <StatCard icon={<Tag className="h-5 w-5" />} label="Categories" value={categories.length} />
        <StatCard
          icon={<Boxes className="h-5 w-5" />}
          label="Featured"
          value={products.filter((p) => p.featured).length}
        />
        <StatCard
          icon={<Boxes className="h-5 w-5" />}
          label="Active"
          value={products.filter((p) => p.active).length}
        />
        <StatCard icon={<Users className="h-5 w-5" />} label="Leads" value={leads.length} />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Create forms */}
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Plus className="h-4 w-4" /> New product
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form action={createProduct} className="space-y-3">
                <Field name="name" label="Name" placeholder="Netflix Premium 4K" required />
                <Field name="slug" label="Slug" placeholder="netflix-premium-4k" required />
                <div className="space-y-1.5">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" placeholder="Short pitch…" className="min-h-[60px]" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field name="priceRupees" label="Price (₹)" type="number" placeholder="199" required />
                  <Field name="mrpRupees" label="MRP (₹)" type="number" placeholder="649" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field name="duration" label="Duration" placeholder="1 Month" />
                  <Field name="badge" label="Badge" placeholder="Bestseller" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="categoryId">Category</Label>
                  <select
                    id="categoryId"
                    name="categoryId"
                    required
                    className="h-11 w-full rounded-xl border border-border bg-foreground/[0.03] px-3 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id} className="bg-background">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <label className="flex items-center gap-2 text-sm text-foreground/80">
                  <input type="checkbox" name="featured" className="h-4 w-4 rounded" />
                  Feature on homepage
                </label>
                <Button type="submit" className="w-full" disabled={!dbReady}>
                  Create product
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Plus className="h-4 w-4" /> New category
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form action={createCategory} className="space-y-3">
                <Field name="name" label="Name" placeholder="Cloud Storage" required />
                <Field name="slug" label="Slug" placeholder="cloud-storage" required />
                <div className="grid grid-cols-2 gap-3">
                  <Field name="icon" label="Lucide icon" placeholder="Package" />
                  <Field name="order" label="Order" type="number" placeholder="9" />
                </div>
                <Field name="accent" label="Accent gradient" placeholder="from-brand-400 to-violetx-500" />
                <Button type="submit" className="w-full" disabled={!dbReady}>
                  Create category
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Tables */}
        <div className="space-y-6 lg:col-span-2">
          {/* Captured leads — follow up with abandoners */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4" /> Leads ({leads.length})
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Numbers captured by the QuickStart popup — reach out to close the sale.
              </p>
            </CardHeader>
            <CardContent className="space-y-2">
              {leads.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No leads yet. They appear here as visitors use the popup.
                </p>
              ) : (
                leads.map((l) => (
                  <div
                    key={l.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-foreground/[0.02] p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium tabular-nums">+91 {l.phone}</span>
                        <Badge variant={l.status === "NEW" ? "accent" : "outline"}>{l.status}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        wants {l.interest} · {new Date(l.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <Button asChild variant="whatsapp" size="sm">
                      <a
                        href={`https://wa.me/91${l.phone}?text=${encodeURIComponent(
                          `Hi! Thanks for your interest in ${l.interest} at Tetra Digital Services. Here are the details:`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="h-4 w-4" /> Chat
                      </a>
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Products ({products.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-foreground/[0.02] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-medium">{p.name}</span>
                      {p.featured && <Badge variant="accent">Featured</Badge>}
                      {!p.active && <Badge variant="outline">Hidden</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {p.categoryName} · {p.duration} · {formatPaise(p.pricePaise, { compact: true })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <form action={toggleProductActive}>
                      <input type="hidden" name="id" value={p.id} />
                      <Button type="submit" variant="ghost" size="sm" disabled={!dbReady}>
                        {p.active ? "Hide" : "Show"}
                      </Button>
                    </form>
                    <form action={deleteProduct}>
                      <input type="hidden" name="id" value={p.id} />
                      <Button type="submit" variant="ghost" size="icon" disabled={!dbReady} aria-label="Delete product">
                        <Trash2 className="h-4 w-4 text-red-400" />
                      </Button>
                    </form>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Categories ({categories.length})</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 sm:grid-cols-2">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-foreground/[0.02] p-3"
                >
                  <div>
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.slug} · {c.productCount} products
                    </p>
                  </div>
                  <form action={deleteCategory}>
                    <input type="hidden" name="id" value={c.id} />
                    <Button type="submit" variant="ghost" size="icon" disabled={!dbReady} aria-label="Delete category">
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </Button>
                  </form>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-400/15 text-brand-200">
          {icon}
        </span>
        <div>
          <p className="text-2xl font-bold tabular-nums">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function Field({
  name,
  label,
  placeholder,
  type = "text",
  required,
}: {
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} placeholder={placeholder} required={required} />
    </div>
  );
}
