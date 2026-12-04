import type {
  Branch,
  Product,
  ProductVariant,
} from '@src/api/contracts/catalog';

import type {
  CatalogSnapshot,
} from './CatalogContext';

type BundledVariant =
  Omit<ProductVariant, 'availableQuantity'> & {
    availableQuantity?: number;
  };

type BundledProduct =
  Omit<Product, 'variants'> & {
    variants: BundledVariant[];
  };

type BundledBranch =
  Omit<
    Branch,
    | 'pickupEnabled'
    | 'acceptsOrders'
    | 'isOpen'
    | 'nextOpensAt'
  > & {
    pickupEnabled?: boolean;
    acceptsOrders?: boolean;
    isOpen?: boolean;
    nextOpensAt?: string | null;
  };

const products = require(
  '../../assets/data/products.json',
) as BundledProduct[];
const categories = require(
  '../../assets/data/categories.json',
) as CatalogSnapshot['categories'];
const banners = require(
  '../../assets/data/banners.json',
) as CatalogSnapshot['banners'];
const branches = require(
  '../../assets/data/branches.json',
) as BundledBranch[];

export function loadBundledCatalogSnapshot():
CatalogSnapshot {
  const snapshot: CatalogSnapshot = {
    products: products.map(product => ({
      ...product,
      variants: product.variants.map(variant => ({
        ...variant,
        availableQuantity:
          variant.availableQuantity ??
          (variant.isAvailable ? 1 : 0),
      })),
    })),
    categories: [...categories].sort(
      (first, second) =>
        first.sortOrder - second.sortOrder,
    ),
    banners: [...banners].sort(
      (first, second) =>
        first.sortOrder - second.sortOrder,
    ),
    branches: branches.map(branch => ({
      ...branch,
      pickupEnabled:
        branch.pickupEnabled ?? false,
      acceptsOrders:
        branch.acceptsOrders ?? false,
      isOpen: branch.isOpen ?? false,
      nextOpensAt: branch.nextOpensAt ?? null,
    })),
  };

  validateBundledSnapshot(snapshot);
  return snapshot;
}

function validateBundledSnapshot(
  snapshot: CatalogSnapshot,
): void {
  if (!snapshot.products.length) {
    throw new Error(
      'The bundled catalog has no products',
    );
  }

  const categoryIDs = new Set(
    snapshot.categories.map(category => category.id),
  );
  const productIDs = new Set<string>();

  for (const product of snapshot.products) {
    if (
      productIDs.has(product.id) ||
      !categoryIDs.has(product.categoryID) ||
      !product.variants.length
    ) {
      throw new Error(
        'The bundled catalog is inconsistent',
      );
    }

    productIDs.add(product.id);
  }
}
