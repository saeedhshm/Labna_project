import {
  NativeModules,
  Platform,
} from 'react-native';

import type {
  Locale,
  Product,
} from '@src/api/contracts/catalog';

type WidgetProduct = {
  id: string;
  nameAR: string;
  nameEN: string;
  priceMinor: number;
  currencyCode: string;
  imageURL?: string;
};

type LabnaWidgetBridge = {
  publishFeaturedProduct: (
    product: WidgetProduct | Record<string, never>,
    language: Locale,
  ) => void;
};

export function publishFeaturedProductWidget(
  products: Product[],
  language: Locale,
): void {
  if (Platform.OS !== 'ios') {
    return;
  }

  const bridge = NativeModules
    .LabnaWidgetBridge as LabnaWidgetBridge | undefined;

  if (!bridge) {
    return;
  }

  const product = products.find(
    candidate =>
      candidate.isFeatured &&
      candidate.variants.some(variant => variant.isAvailable),
  );
  const variant = product?.variants
    .filter(candidate => candidate.isAvailable)
    .sort((first, second) =>
      first.priceMinor - second.priceMinor)[0];

  if (!product || !variant) {
    bridge.publishFeaturedProduct({}, language);
    return;
  }

  bridge.publishFeaturedProduct({
    id: product.id,
    nameAR: product.name.ar,
    nameEN: product.name.en,
    priceMinor: variant.priceMinor,
    currencyCode: variant.currencyCode,
    imageURL: product.imageURLs[0],
  }, language);
}
