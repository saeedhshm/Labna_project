import AsyncStorage from '@react-native-async-storage/async-storage';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  Animated,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Ionicons,
} from '@react-native-vector-icons/ionicons/static';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import {
  useTranslation,
} from 'react-i18next';

import type {
  LocalizedText,
  Product,
  ProductVariant,
} from '@src/api/contracts/catalog';

import {
  useCatalog,
} from '@src/features/catalog/CatalogContext';

import {
  localizedText,
} from '@src/features/catalog/catalogFormatting';

import type {
  AppLanguage,
} from '@src/i18n';

import {
  colors,
  radii,
  shadows,
  sizes,
  spacing,
  typography,
} from '@src/theme';

const CART_CACHE_KEY =
  'labna.cart.items.v1';

export type CartItem = {
  productID: string;
  variantID: string;
  quantity: number;
  productName: LocalizedText;
  variantLabel: LocalizedText;
  priceAtAdditionMinor: number;
  currencyCode: string;
};

export type CartAvailability =
  | 'available'
  | 'productRemoved'
  | 'variantRemoved'
  | 'unavailable';

export type CartLine = {
  id: string;
  item: CartItem;
  product: Product | null;
  variant: ProductVariant | null;
  availability: CartAvailability;
  currentUnitPriceMinor: number | null;
  currentSubtotalMinor: number | null;
};

type StoredCart = {
  version: 1;
  items: CartItem[];
};

type StoredCartResult = {
  items: CartItem[];
  failed: boolean;
};

type AddedToast = {
  id: number;
  productName: string;
};

type CartContextValue = {
  items: CartItem[];
  lines: CartLine[];
  totalQuantity: number;
  totalMinor: number;
  currencyCode: string;
  containsUnavailableItems: boolean;
  persistenceFailed: boolean;
  add: (
    product: Product,
    variant: ProductVariant,
    quantity: number,
  ) => void;
  setQuantity: (
    productID: string,
    variantID: string,
    quantity: number,
  ) => void;
  remove: (
    productID: string,
    variantID: string,
  ) => void;
  removeAll: () => void;
};

const CartContext =
  createContext<CartContextValue | null>(
    null,
  );

type CartProviderProps = {
  children: React.ReactNode;
};

export function CartProvider({
  children,
}: CartProviderProps) {
  const { i18n } = useTranslation();
  const { snapshot } = useCatalog();

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const [items, setItemsState] =
    useState<CartItem[]>([]);

  const [persistenceFailed,
    setPersistenceFailed] =
    useState(false);

  const [addedToast, setAddedToast] =
    useState<AddedToast | null>(null);

  const itemsRef = useRef<CartItem[]>([]);
  const hasMutatedRef = useRef(false);
  const toastIDRef = useRef(0);
  const persistenceQueueRef =
    useRef<Promise<void>>(
      Promise.resolve(),
    );

  const setItems = useCallback(
    (nextItems: CartItem[]) => {
      itemsRef.current = nextItems;
      setItemsState(nextItems);
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;

    async function restoreCart() {
      const restored =
        await readStoredCart();

      if (
        !cancelled &&
        !hasMutatedRef.current
      ) {
        setItems(restored.items);
        setPersistenceFailed(
          restored.failed,
        );
      }
    }

    restoreCart();

    return () => {
      cancelled = true;
    };
  }, [setItems]);

  const persist = useCallback(
    (nextItems: CartItem[]) => {
      persistenceQueueRef.current =
        persistenceQueueRef.current.then(
          async () => {
            try {
              const storedCart: StoredCart = {
                version: 1,
                items: nextItems,
              };

              await AsyncStorage.setItem(
                CART_CACHE_KEY,
                JSON.stringify(storedCart),
              );

              setPersistenceFailed(false);
            } catch {
              setPersistenceFailed(true);
            }
          },
        );

      return persistenceQueueRef.current;
    },
    [],
  );

  const add = useCallback(
    (
      product: Product,
      variant: ProductVariant,
      quantity: number,
    ) => {
      if (
        quantity <= 0 ||
        !variant.isAvailable ||
        !product.variants.some(
          item => item.id === variant.id,
        )
      ) {
        return;
      }

      const previousItems =
        itemsRef.current;

      hasMutatedRef.current = true;

      const matchingIndex =
        previousItems.findIndex(
          item =>
            item.productID === product.id &&
            item.variantID === variant.id,
        );

      let nextItems: CartItem[];

      if (matchingIndex >= 0) {
        nextItems = previousItems.map(
          (item, index) =>
            index === matchingIndex
              ? {
                  productID: product.id,
                  variantID: variant.id,
                  quantity:
                    item.quantity + quantity,
                  productName: product.name,
                  variantLabel: variant.label,
                  priceAtAdditionMinor:
                    variant.priceMinor,
                  currencyCode:
                    variant.currencyCode,
                }
              : item,
        );
      } else {
        nextItems = [
          ...previousItems,
          {
            productID: product.id,
            variantID: variant.id,
            quantity,
            productName: product.name,
            variantLabel: variant.label,
            priceAtAdditionMinor:
              variant.priceMinor,
            currencyCode:
              variant.currencyCode,
          },
        ];
      }

      setItems(nextItems);
      persist(nextItems).catch(() => undefined);

      toastIDRef.current += 1;

      setAddedToast({
        id: toastIDRef.current,
        productName: localizedText(
          product.name,
          language,
        ),
      });
    },
    [language, persist, setItems],
  );

  const setQuantity = useCallback(
    (
      productID: string,
      variantID: string,
      quantity: number,
    ) => {
      hasMutatedRef.current = true;

      const nextItems =
        quantity <= 0
          ? itemsRef.current.filter(
              item =>
                item.productID !== productID ||
                item.variantID !== variantID,
            )
          : itemsRef.current.map(item =>
              item.productID === productID &&
              item.variantID === variantID
                ? {
                    ...item,
                    quantity: Math.min(
                      quantity,
                      99,
                    ),
                  }
                : item,
            );

      setItems(nextItems);
      persist(nextItems).catch(() => undefined);
    },
    [persist, setItems],
  );

  const remove = useCallback(
    (
      productID: string,
      variantID: string,
    ) => {
      hasMutatedRef.current = true;

      const nextItems =
        itemsRef.current.filter(
          item =>
            item.productID !== productID ||
            item.variantID !== variantID,
        );

      setItems(nextItems);
      persist(nextItems).catch(() => undefined);
    },
    [persist, setItems],
  );

  const removeAll = useCallback(() => {
    hasMutatedRef.current = true;
    setItems([]);
    persist([]).catch(() => undefined);
  }, [persist, setItems]);

  const lines = useMemo(() => {
    const productsByID = new Map(
      (snapshot?.products ?? []).map(
        product =>
          [product.id, product] as const,
      ),
    );

    return items.map(item => {
      const product =
        productsByID.get(item.productID) ??
        null;

      const variant =
        product?.variants.find(
          candidate =>
            candidate.id === item.variantID,
        ) ?? null;

      let availability: CartAvailability;

      if (!product) {
        availability = 'productRemoved';
      } else if (!variant) {
        availability = 'variantRemoved';
      } else if (!variant.isAvailable) {
        availability = 'unavailable';
      } else {
        availability = 'available';
      }

      const currentUnitPriceMinor =
        availability === 'available' &&
        variant
          ? variant.priceMinor
          : null;

      return {
        id: cartLineID(
          item.productID,
          item.variantID,
        ),
        item,
        product,
        variant,
        availability,
        currentUnitPriceMinor,
        currentSubtotalMinor:
          currentUnitPriceMinor === null
            ? null
            : currentUnitPriceMinor *
              item.quantity,
      } satisfies CartLine;
    });
  }, [items, snapshot?.products]);

  const totalQuantity = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + item.quantity,
        0,
      ),
    [items],
  );

  const totalMinor = useMemo(
    () =>
      lines.reduce(
        (total, line) =>
          total +
          (line.currentSubtotalMinor ?? 0),
        0,
      ),
    [lines],
  );

  const currencyCode =
    lines.find(
      line =>
        line.availability === 'available',
    )?.variant?.currencyCode ?? 'EGP';

  const containsUnavailableItems =
    lines.some(
      line =>
        line.availability !== 'available',
    );

  const value = useMemo(
    () => ({
      items,
      lines,
      totalQuantity,
      totalMinor,
      currencyCode,
      containsUnavailableItems,
      persistenceFailed,
      add,
      setQuantity,
      remove,
      removeAll,
    }),
    [
      add,
      containsUnavailableItems,
      currencyCode,
      items,
      lines,
      persistenceFailed,
      remove,
      removeAll,
      setQuantity,
      totalMinor,
      totalQuantity,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      <View style={styles.providerRoot}>
        {children}

        {addedToast ? (
          <AddedToCartToast
            key={addedToast.id}
            productName={
              addedToast.productName
            }
            onDismiss={() => {
              setAddedToast(current =>
                current?.id ===
                addedToast.id
                  ? null
                  : current,
              );
            }}
          />
        ) : null}
      </View>
    </CartContext.Provider>
  );
}

export function cartLineID(
  productID: string,
  variantID: string,
): string {
  return `${productID}::${variantID}`;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      'useCart must be used inside CartProvider',
    );
  }

  return context;
}

type AddedToCartToastProps = {
  productName: string;
  onDismiss: () => void;
};

function AddedToCartToast({
  productName,
  onDismiss,
}: AddedToCartToastProps) {
  const { t, i18n } = useTranslation();

  const isArabic =
    i18n.resolvedLanguage?.startsWith('ar');

  const progress = useRef(
    new Animated.Value(0),
  ).current;

  const dismissRef = useRef(onDismiss);

  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    Animated.spring(progress, {
      toValue: 1,
      damping: 18,
      stiffness: 180,
      mass: 0.8,
      useNativeDriver: true,
    }).start();

    const timeout = setTimeout(() => {
      Animated.timing(progress, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }).start(() => {
        dismissRef.current();
      });
    }, 2000);

    return () => {
      clearTimeout(timeout);
      progress.stopAnimation();
    };
  }, [progress]);

  return (
    <SafeAreaView
      pointerEvents="none"
      edges={['top', 'left', 'right']}
      style={styles.toastOverlay}
    >
      <Animated.View
        accessible
        accessibilityRole="text"
        accessibilityLabel={t(
          'cart.added',
          { productName },
        )}
        style={[
          styles.toast,
          isArabic
            ? styles.toastRTL
            : styles.toastLTR,
          {
            opacity: progress,
            transform: [
              {
                translateY:
                  progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-24, 0],
                  }),
              },
            ],
          },
        ]}
      >
        <Ionicons
          accessible={false}
          name="checkmark-circle"
          size={22}
          color={colors.white}
        />

        <Text
          accessible={false}
          style={styles.toastText}
        >
          {t('cart.added', {
            productName,
          })}
        </Text>
      </Animated.View>
    </SafeAreaView>
  );
}

async function readStoredCart():
Promise<StoredCartResult> {
  try {
    const storedValue =
      await AsyncStorage.getItem(
        CART_CACHE_KEY,
      );

    if (!storedValue) {
      return {
        items: [],
        failed: false,
      };
    }

    const parsedValue =
      JSON.parse(
        storedValue,
      ) as Partial<StoredCart>;

    if (
      parsedValue.version !== 1 ||
      !Array.isArray(parsedValue.items)
    ) {
      return {
        items: [],
        failed: true,
      };
    }

    return {
      items: parsedValue.items.filter(
        isCartItem,
      ),
      failed: false,
    };
  } catch {
    return {
      items: [],
      failed: true,
    };
  }
}

function isCartItem(
  value: unknown,
): value is CartItem {
  if (
    typeof value !== 'object' ||
    value === null
  ) {
    return false;
  }

  const item = value as Partial<CartItem>;

  return (
    typeof item.productID === 'string' &&
    typeof item.variantID === 'string' &&
    typeof item.quantity === 'number' &&
    item.quantity > 0 &&
    isLocalizedText(item.productName) &&
    isLocalizedText(item.variantLabel) &&
    typeof item.priceAtAdditionMinor ===
      'number' &&
    typeof item.currencyCode === 'string'
  );
}

function isLocalizedText(
  value: unknown,
): value is LocalizedText {
  if (
    typeof value !== 'object' ||
    value === null
  ) {
    return false;
  }

  const text =
    value as Partial<LocalizedText>;

  return (
    typeof text.ar === 'string' &&
    typeof text.en === 'string'
  );
}

const styles = StyleSheet.create({
  providerRoot: {
    flex: 1,
  },

  toastOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    zIndex: 1000,
    paddingHorizontal: spacing.medium,
  },

  toast: {
    ...shadows.toast,
    minHeight: sizes.buttonMinimumHeight,
    alignItems: 'center',
    gap: spacing.small,
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.small,
    borderRadius: radii.medium,
    backgroundColor: colors.labnaGreen,
  },

  toastLTR: {
    direction: 'ltr',
    flexDirection: 'row',
  },

  toastRTL: {
    direction: 'ltr',
    flexDirection: 'row-reverse',
  },

  toastText: {
    ...typography.headline,
    flex: 1,
    color: colors.white,
    textAlign: 'auto',
  },
});
