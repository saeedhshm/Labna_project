import React, {
  useEffect,
  useLayoutEffect,
  useState,
} from 'react';

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Ionicons,
} from '@react-native-vector-icons/ionicons/static';

import type {
  NativeStackNavigationOptions,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import {
  useTranslation,
} from 'react-i18next';

import {
  FavoriteButton,
  ProductImageGallery,
  QuantityStepper,
  VariantSelector,
} from '@src/components/catalog';

import {
  useCart,
} from '@src/features/cart';

import {
  useCatalog,
} from '@src/features/catalog/CatalogContext';

import {
  formatPrice,
  localizedText,
} from '@src/features/catalog/catalogFormatting';

import {
  useRecentlyViewed,
} from '@src/features/recentlyViewed';

import type {
  AppLanguage,
} from '@src/i18n';

import type {
  CatalogStackParamList,
  HomeStackParamList,
  MoreStackParamList,
} from '@src/navigation/navigationTypes';

import {
  colors,
  radii,
  sizes,
  spacing,
  typography,
} from '@src/theme';

type HomeProductDetailsScreenProps =
  NativeStackScreenProps<
    HomeStackParamList,
    'ProductDetails'
  >;

type CatalogProductDetailsScreenProps =
  NativeStackScreenProps<
    CatalogStackParamList,
    'ProductDetails'
  >;

type MoreProductDetailsScreenProps =
  NativeStackScreenProps<
    MoreStackParamList,
    'ProductDetails'
  >;

type DetailsNavigation = {
  setOptions: (
    options: NativeStackNavigationOptions,
  ) => void;
};

type ProductDetailsContentProps = {
  productId: string;
  navigation: DetailsNavigation;
};

export function HomeProductDetailsScreen({
  navigation,
  route,
}: HomeProductDetailsScreenProps) {
  return (
    <ProductDetailsContent
      productId={route.params.productId}
      navigation={navigation}
    />
  );
}

export function CatalogProductDetailsScreen({
  navigation,
  route,
}: CatalogProductDetailsScreenProps) {
  return (
    <ProductDetailsContent
      productId={route.params.productId}
      navigation={navigation}
    />
  );
}

export function MoreProductDetailsScreen({
  navigation,
  route,
}: MoreProductDetailsScreenProps) {
  return (
    <ProductDetailsContent
      productId={route.params.productId}
      navigation={navigation}
    />
  );
}

function ProductDetailsContent({
  productId,
  navigation,
}: ProductDetailsContentProps) {
  const { t, i18n } = useTranslation();
  const { snapshot } = useCatalog();
  const { add } = useCart();
  const { record } = useRecentlyViewed();

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const isArabic = language === 'ar';

  const product =
    snapshot?.products.find(
      item => item.id === productId,
    ) ?? null;

  const viewedProductID = product?.id;

  const [selectedVariantId,
    setSelectedVariantId] =
    useState<string | null>(() =>
      product?.variants.find(
        variant => variant.isAvailable,
      )?.id ?? null,
    );

  const [quantity, setQuantity] =
    useState(1);

  useEffect(() => {
    if (viewedProductID) {
      record(viewedProductID);
    }
  }, [record, viewedProductID]);

  const productName = product
    ? localizedText(
        product.name,
        language,
      )
    : '';

  useLayoutEffect(() => {
    navigation.setOptions({
      title: productName,
      headerLargeTitle: false,
      headerRight: product
        ? () => (
            <FavoriteButton
              productID={product.id}
            />
          )
        : undefined,
    });
  }, [
    navigation,
    product,
    productName,
  ]);

  const selectedVariant =
    product?.variants.find(
      variant =>
        variant.id === selectedVariantId &&
        variant.isAvailable,
    ) ?? null;

  const selectedTotal = selectedVariant
    ? formatPrice(
        selectedVariant.priceMinor *
          quantity,
        selectedVariant.currencyCode,
        language,
      )
    : null;

  const screenStyle = [
    styles.screen,
    isArabic
      ? styles.screenRTL
      : styles.screenLTR,
  ];

  if (!product) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <View style={styles.unavailableState}>
          <Text style={styles.unavailableTitle}>
            {t('product.unavailable')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const availableProduct = product;

  function addToCart() {
    if (!selectedVariant) {
      return;
    }

    add(
      availableProduct,
      selectedVariant,
      quantity,
    );
  }

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={screenStyle}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.scrollContent
        }
      >
        <ProductImageGallery
          imageURLs={product.imageURLs}
        />

        <View style={styles.details}>
          <Text style={styles.productName}>
            {productName}
          </Text>

          <Text style={styles.description}>
            {localizedText(
              product.description,
              language,
            )}
          </Text>

          <VariantSelector
            variants={product.variants}
            selectedVariantId={
              selectedVariantId
            }
            onSelect={setSelectedVariantId}
          />

          <View style={styles.quantityRow}>
            <Text style={styles.quantityTitle}>
              {t('quantity.title')}
            </Text>

            <QuantityStepper
              quantity={quantity}
              onChange={setQuantity}
            />
          </View>

          <View style={styles.information}>
            <DisclosureRow
              title={t(
                'product.ingredients',
              )}
              content={localizedText(
                product.ingredients,
                language,
              )}
            />

            <View style={styles.divider} />

            <DisclosureRow
              title={t('product.storage')}
              content={localizedText(
                product.storageInstructions,
                language,
              )}
            />
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={[
            selectedVariant
              ? t('product.addToCart')
              : t('product.unavailable'),
            selectedTotal,
          ]
            .filter(Boolean)
            .join(', ')}
          accessibilityState={{
            disabled: !selectedVariant,
          }}
          testID="productDetails.add"
          disabled={!selectedVariant}
          onPress={addToCart}
          style={({ pressed }) => [
            styles.addButton,
            !selectedVariant
              ? styles.addButtonDisabled
              : undefined,
            pressed
              ? styles.addButtonPressed
              : undefined,
          ]}
        >
          <Text style={styles.addButtonText}>
            {selectedVariant
              ? t('product.addToCart')
              : t('product.unavailable')}
          </Text>

          {selectedTotal ? (
            <Text style={styles.addButtonPrice}>
              {selectedTotal}
            </Text>
          ) : null}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

type DisclosureRowProps = {
  title: string;
  content: string;
};

function DisclosureRow({
  title,
  content,
}: DisclosureRowProps) {
  const [expanded, setExpanded] =
    useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded }}
      onPress={() => {
        setExpanded(current => !current);
      }}
      style={styles.disclosure}
    >
      <View style={styles.disclosureHeader}>
        <Text style={styles.disclosureTitle}>
          {title}
        </Text>

        <Ionicons
          accessible={false}
          name={
            expanded
              ? 'chevron-up'
              : 'chevron-down'
          }
          size={18}
          color={colors.labnaGreen}
        />
      </View>

      {expanded ? (
        <Text style={styles.disclosureContent}>
          {content}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },

  screenLTR: {
    direction: 'ltr',
  },

  screenRTL: {
    direction: 'rtl',
  },

  scrollContent: {
    paddingBottom: spacing.large,
  },

  details: {
    gap: spacing.medium,
    paddingHorizontal: spacing.large,
    paddingTop: spacing.large,
    paddingBottom: spacing.large,
  },

  productName: {
    ...typography.title,
    color: colors.labnaInk,
    textAlign: 'auto',
  },

  description: {
    ...typography.body,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },

  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },

  quantityTitle: {
    ...typography.headline,
    flex: 1,
    color: colors.labnaInk,
    textAlign: 'auto',
  },

  information: {
    width: '100%',
  },

  disclosure: {
    paddingVertical: spacing.medium,
  },

  disclosureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },

  disclosureTitle: {
    ...typography.body,
    flex: 1,
    color: colors.labnaInk,
    textAlign: 'auto',
  },

  disclosureContent: {
    ...typography.body,
    paddingTop: spacing.small,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.labnaBorder,
  },

  footer: {
    padding: spacing.medium,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.labnaBorder,
    backgroundColor: colors.white94,
  },

  addButton: {
    minHeight: sizes.buttonMinimumHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
    paddingHorizontal: spacing.medium,
    borderRadius: radii.medium,
    backgroundColor: colors.labnaGreen,
  },

  addButtonPressed: {
    backgroundColor: colors.green82,
    transform: [
      {
        scale: 0.98,
      },
    ],
  },

  addButtonDisabled: {
    opacity: 0.45,
  },

  addButtonText: {
    ...typography.headline,
    color: colors.white,
  },

  addButtonPrice: {
    ...typography.headline,
    color: colors.white,
    fontVariant: ['tabular-nums'],
  },

  unavailableState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.large,
  },

  unavailableTitle: {
    ...typography.title,
    color: colors.labnaMuted,
    textAlign: 'center',
  },
});
