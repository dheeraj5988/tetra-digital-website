// Shared domain types for the Tetra storefront.
// Money is always handled in paise (integer) to avoid float rounding bugs.

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  accent: string;
  order: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  pricePaise: number;
  mrpPaise?: number | null;
  currency: string;
  duration: string;
  imageUrl: string;
  badge?: string | null;
  featured: boolean;
  active: boolean;
  stock: number;
  categoryId: string;
  categorySlug?: string;
}

export interface CartLine {
  productId: string;
  name: string;
  slug: string;
  duration: string;
  pricePaise: number;
  imageUrl: string;
  quantity: number;
}

export interface DeliveryProof {
  id: string;
  productName: string;
  buyerName: string;
  city: string;
  createdAt: string;
}
