import {
  NativeModules,
} from 'react-native';

import type {
  Product,
} from '../src/api/contracts/catalog';
import {
  publishFeaturedProductWidget,
} from '../src/features/catalog/widgetPublisher';

const product: Product = {
  id: 'milk-full',
  categoryID: 'milk',
  name: {
    ar: 'حليب كامل الدسم',
    en: 'Full Cream Milk',
  },
  description: { ar: '', en: '' },
  imageURLs: ['https://example.com/milk.jpg'],
  ingredients: { ar: '', en: '' },
  storageInstructions: { ar: '', en: '' },
  isFeatured: true,
  isDemo: false,
  variants: [
    {
      id: 'large',
      label: { ar: 'كبير', en: 'Large' },
      quantity: 1000,
      unit: 'ml',
      priceMinor: 5500,
      currencyCode: 'EGP',
      isAvailable: true,
      availableQuantity: 4,
    },
    {
      id: 'small',
      label: { ar: 'صغير', en: 'Small' },
      quantity: 500,
      unit: 'ml',
      priceMinor: 3000,
      currencyCode: 'EGP',
      isAvailable: true,
      availableQuantity: 2,
    },
  ],
};

describe('widget publisher', () => {
  const publishFeaturedProduct = jest.fn();

  beforeEach(() => {
    publishFeaturedProduct.mockClear();
    NativeModules.LabnaWidgetBridge = {
      publishFeaturedProduct,
    };
  });

  it('publishes the featured product at its lowest available price', () => {
    publishFeaturedProductWidget([product], 'ar');

    expect(publishFeaturedProduct).toHaveBeenCalledWith({
      id: 'milk-full',
      nameAR: 'حليب كامل الدسم',
      nameEN: 'Full Cream Milk',
      priceMinor: 3000,
      currencyCode: 'EGP',
      imageURL: 'https://example.com/milk.jpg',
    }, 'ar');
  });

  it('clears stale widget data when no featured product exists', () => {
    publishFeaturedProductWidget([], 'en');

    expect(publishFeaturedProduct)
      .toHaveBeenCalledWith({}, 'en');
  });
});
