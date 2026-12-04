import React, {
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type {
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import {
  useTranslation,
} from 'react-i18next';

import {
  ProductImage,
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

import type {
  AppLanguage,
} from '@src/i18n';

import type {
  RootStackParamList,
} from '@src/navigation/navigationTypes';

import {
  colors,
  radii,
  sizes,
  spacing,
  typography,
} from '@src/theme';

type QuickAddScreenProps =
  NativeStackScreenProps<
    RootStackParamList,
    'QuickAdd'
  >;

export function QuickAddScreen({
  navigation,
  route,
}: QuickAddScreenProps) {
  const { t, i18n } = useTranslation();
  const { snapshot } = useCatalog();
  const { add } = useCart();

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const isArabic = language === 'ar';

  const product = useMemo(
    () =>
      snapshot?.products.find(
        item =>
          item.id === route.params.productId,
      ) ?? null,
    [route.params.productId, snapshot?.products],
  );

  const [selectedVariantId,
    setSelectedVariantId] =
    useState<string | null>(() =>
      product?.variants.find(
        variant => variant.isAvailable,
      )?.id ?? null,
    );

  const [quantity, setQuantity] =
    useState(1);

  useLayoutEffect(() => {
    const closeButton = () => (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(
          'action.close',
        )}
        hitSlop={8}
        onPress={() => {
          navigation.goBack();
        }}
        style={({ pressed }) => [
          styles.closeButton,
          pressed
            ? styles.closeButtonPressed
            : undefined,
        ]}
      >
        <Text style={styles.closeButtonText}>
          {t('action.close')}
        </Text>
      </Pressable>
    );

    navigation.setOptions({
      title: t('quickAdd.title'),
      headerLeft:
        isArabic ? undefined : closeButton,
      headerRight:
        isArabic ? closeButton : undefined,
    });
  }, [isArabic, navigation, t]);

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

  function confirmAdd() {
    if (!selectedVariant) {
      return;
    }

    add(
      availableProduct,
      selectedVariant,
      quantity,
    );

    navigation.goBack();
  }

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={screenStyle}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.productHeader}>
          <View style={styles.productImage}>
            <ProductImage
              url={product.imageURLs[0]}
            />
          </View>

          <View style={styles.productCopy}>
            <Text style={styles.productName}>
              {localizedText(
                product.name,
                language,
              )}
            </Text>

            <Text
              numberOfLines={3}
              style={styles.productDescription}
            >
              {localizedText(
                product.description,
                language,
              )}
            </Text>
          </View>
        </View>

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
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={[
            t('product.addToCart'),
            selectedTotal,
          ]
            .filter(Boolean)
            .join(', ')}
          accessibilityState={{
            disabled: !selectedVariant,
          }}
          testID="quickAdd.confirm"
          disabled={!selectedVariant}
          onPress={confirmAdd}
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
            {t('product.addToCart')}
          </Text>

          {selectedVariant ? (
            <Text style={styles.addButtonPrice}>
              {selectedTotal}
            </Text>
          ) : null}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream25,
  },

  screenLTR: {
    direction: 'ltr',
  },

  screenRTL: {
    direction: 'rtl',
  },

  content: {
    gap: spacing.large,
    padding: spacing.large,
  },

  productHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.medium,
  },

  productImage: {
    width: sizes.quickAddImage,
    height: sizes.quickAddImage,
    overflow: 'hidden',
    borderRadius: radii.medium,
  },

  productCopy: {
    flex: 1,
    minWidth: 0,
    gap: spacing.small,
  },

  productName: {
    ...typography.brand,
    color: colors.labnaInk,
    textAlign: 'auto',
  },

  productDescription: {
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

  closeButton: {
    minHeight: sizes.minimumTouchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.extraSmall,
  },

  closeButtonPressed: {
    opacity: 0.55,
  },

  closeButtonText: {
    ...typography.body,
    color: colors.labnaGreen,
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
