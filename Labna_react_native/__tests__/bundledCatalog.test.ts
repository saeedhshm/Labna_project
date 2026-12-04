import {
  loadBundledCatalogSnapshot,
} from '../src/features/catalog/bundledCatalog';

describe('bundled catalog fallback', () => {
  it('contains internally consistent, normalized data', () => {
    const snapshot = loadBundledCatalogSnapshot();
    const categoryIDs = new Set(
      snapshot.categories.map(category => category.id),
    );

    expect(snapshot.products.length).toBeGreaterThan(0);
    expect(snapshot.categories.length).toBeGreaterThan(0);
    expect(snapshot.banners.length).toBeGreaterThan(0);
    expect(snapshot.branches.length).toBeGreaterThan(0);

    for (const product of snapshot.products) {
      expect(categoryIDs.has(product.categoryID)).toBe(true);
      expect(product.variants.length).toBeGreaterThan(0);

      for (const variant of product.variants) {
        expect(variant.availableQuantity)
          .toBeGreaterThanOrEqual(0);
      }
    }

    for (const branch of snapshot.branches) {
      expect(typeof branch.pickupEnabled).toBe('boolean');
      expect(typeof branch.acceptsOrders).toBe('boolean');
      expect(typeof branch.isOpen).toBe('boolean');
    }
  });
});
