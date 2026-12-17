import { CATEGORIES } from '@/src/data/categories';
import { DISTRICTS, STORE_SETTINGS } from '@/src/data/districts';
import { PRODUCTS, PRODUCT_VARIANTS } from '@/src/data/products';
import { getAppMode } from '@/src/lib/mode';
import { getLocalDb } from '@/src/services/localDb';
import type { Category, District, Product, ProductVariant, ProductWithVariants } from '@/src/types/domain';

export interface ComputedCartLine {
  variantId: string;
  productId: string;
  slug: string;
  productName: string;
  brand: string;
  variantLabel: string;
  unitPriceCents: number;
  compareAtCents?: number;
  qty: number;
  lineTotalCents: number;
  stock: number;
  image: string;
  pastel: Product['pastel'];
}

export interface CartTotalsSummary {
  lines: ComputedCartLine[];
  subtotalCents: number;
  shippingCents: number | null;
  totalCents: number;
  freeShippingRemainingCents: number;
}

export interface CatalogService {
  getCategories(): Category[];
  listProducts(): ProductWithVariants[];
  getFeaturedProducts(): ProductWithVariants[];
  getProductBySlug(slug: string): ProductWithVariants | undefined;
  getVariantRecord(variantId: string): { product: Product; variant: ProductVariant } | undefined;
  getRelatedProducts(productId: string, limit?: number): ProductWithVariants[];
  getDistricts(): District[];
  calculateTotals(
    items: { variantId: string; qty: number }[],
    districtName?: string,
  ): CartTotalsSummary;
}

function hydrateVariants(productId: string, variantStocks: Record<string, number>): ProductVariant[] {
  return PRODUCT_VARIANTS.filter((variant) => variant.productId === productId && variant.isActive).map(
    (variant) => ({
      ...variant,
      stock: variantStocks[variant.id] ?? variant.stock,
    }),
  );
}

const localCatalogService: CatalogService = {
  getCategories() {
    return CATEGORIES;
  },

  listProducts() {
    const db = getLocalDb();
    return PRODUCTS.filter((p) => p.isActive).map((product) => ({
      product,
      variants: hydrateVariants(product.id, db.variantStocks),
    }));
  },

  getFeaturedProducts() {
    return this.listProducts().filter((entry) => entry.product.isFeatured);
  },

  getProductBySlug(slug) {
    const db = getLocalDb();
    const product = PRODUCTS.find((p) => p.slug === slug && p.isActive);
    if (!product) return undefined;
    return {
      product,
      variants: hydrateVariants(product.id, db.variantStocks),
    };
  },

  getVariantRecord(variantId) {
    const db = getLocalDb();
    const rawVariant = PRODUCT_VARIANTS.find((v) => v.id === variantId && v.isActive);
    if (!rawVariant) return undefined;
    const product = PRODUCTS.find((p) => p.id === rawVariant.productId && p.isActive);
    if (!product) return undefined;
    return {
      product,
      variant: {
        ...rawVariant,
        stock: db.variantStocks[rawVariant.id] ?? rawVariant.stock,
      },
    };
  },

  getRelatedProducts(productId, limit = 4) {
    const all = this.listProducts();
    const current = all.find((entry) => entry.product.id === productId);
    if (!current) return all.slice(0, limit);

    return all
      .filter((entry) => entry.product.id !== productId)
      .sort((a, b) => {
        const aSameCat = a.product.categoryId === current.product.categoryId ? 2 : 0;
        const bSameCat = b.product.categoryId === current.product.categoryId ? 2 : 0;
        const aSharedSp = a.product.species.some((s) => current.product.species.includes(s)) ? 1 : 0;
        const bSharedSp = b.product.species.some((s) => current.product.species.includes(s)) ? 1 : 0;
        return bSameCat + bSharedSp - (aSameCat + aSharedSp);
      })
      .slice(0, limit);
  },

  getDistricts() {
    return DISTRICTS.filter((d) => d.isActive);
  },

  calculateTotals(items, districtName) {
    const lines: ComputedCartLine[] = [];
    for (const entry of items) {
      if (entry.qty <= 0) continue;
      const record = this.getVariantRecord(entry.variantId);
      if (!record) continue;
      const { product, variant } = record;
      const qty = Math.min(entry.qty, Math.max(variant.stock, 0), 20);
      if (qty <= 0) continue;

      lines.push({
        variantId: variant.id,
        productId: product.id,
        slug: product.slug,
        productName: product.name,
        brand: product.brand,
        variantLabel: variant.label,
        unitPriceCents: variant.priceCents,
        compareAtCents: variant.compareAtCents,
        qty,
        lineTotalCents: variant.priceCents * qty,
        stock: variant.stock,
        image: product.images[0] ?? '',
        pastel: product.pastel,
      });
    }

    const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
    const freeThreshold = STORE_SETTINGS.freeShippingThresholdCents;
    const freeShippingRemainingCents = Math.max(0, freeThreshold - subtotalCents);

    let shippingCents: number | null = null;
    if (subtotalCents >= freeThreshold && lines.length > 0) {
      shippingCents = 0;
    } else if (districtName) {
      const district = this.getDistricts().find((d) => d.name === districtName);
      if (district) {
        shippingCents = district.feeCents;
      }
    }

    const totalCents = subtotalCents + (shippingCents ?? 0);

    return {
      lines,
      subtotalCents,
      shippingCents,
      totalCents,
      freeShippingRemainingCents,
    };
  },
};

export const catalogService: CatalogService =
  getAppMode() === 'system' ? localCatalogService : localCatalogService;

// Helpers compatibles para Home
export function getCategories(): Category[] {
  return catalogService.getCategories();
}

export function getBestSellerProducts(): ProductWithVariants[] {
  return catalogService.getFeaturedProducts();
}

export function getDistricts(): District[] {
  return catalogService.getDistricts();
}
