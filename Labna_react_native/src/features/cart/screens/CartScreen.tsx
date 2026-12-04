import React, {
  useEffect,
  useMemo,
  useRef,
} from 'react';

import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';

import {
  Ionicons,
} from '@react-native-vector-icons/ionicons/static';

import type {
  ComponentProps,
} from 'react';

import type {
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import {
  useTranslation,
} from 'react-i18next';

import type {
  CartValidationItem,
  CartValidationReason,
} from '@src/api/contracts/cart';

import {
  PriceText,
  ProductImage,
  QuantityStepper,
} from '@src/components/catalog';

import {
  PrimaryButton,
} from '@src/components/buttons';

import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@src/components/states/ScreenStates';

import {
  useCart,
  useCartValidation,
  type CartAvailability,
  type CartLine,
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
  CartStackParamList,
} from '@src/navigation/navigationTypes';

import {
  colors,
  radii,
  spacing,
  typography,
} from '@src/theme';

type CartScreenProps = NativeStackScreenProps<
  CartStackParamList,
  'Cart'
>;

type IoniconName = ComponentProps<
  typeof Ionicons
>['name'];

export function CartScreen({
  navigation,
}: CartScreenProps) {
  const { t, i18n } = useTranslation();

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const isArabic = language === 'ar';

  const {
    snapshot,
    isInitialLoading,
    error,
    reload,
  } = useCatalog();

  const cart = useCart();
  const validation = useCartValidation();

  const validateRef = useRef(
    validation.validate,
  );

  const resetRef = useRef(
    validation.reset,
  );

  useEffect(() => {
    validateRef.current =
      validation.validate;
    resetRef.current = validation.reset;
  }, [
    validation.reset,
    validation.validate,
  ]);

  const cartContentKey = useMemo(
    () =>
      JSON.stringify(
        cart.items.map(item => [
          item.productID,
          item.variantID,
          item.quantity,
        ]),
      ),
    [cart.items],
  );

  useEffect(() => {
    if (cart.items.length) {
      validateRef.current().catch(
        () => undefined,
      );
    } else {
      resetRef.current();
    }
  }, [cart.items.length, cartContentKey]);

  const screenStyle = [
    styles.screen,
    isArabic
      ? styles.screenRTL
      : styles.screenLTR,
  ];

  if (isInitialLoading && !snapshot) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <LoadingState
          title={t('data.loading')}
        />
      </SafeAreaView>
    );
  }

  if (error && !snapshot) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <ErrorState
          title={t('data.error.title')}
          message={error}
          retryTitle={t('data.retry')}
          onRetry={reload}
        />
      </SafeAreaView>
    );
  }

  if (!snapshot) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <LoadingState
          title={t('data.loading')}
        />
      </SafeAreaView>
    );
  }

  if (!cart.items.length) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <EmptyState
          title={t('empty.title')}
          message={t('empty.message')}
          icon="bag-outline"
        />
      </SafeAreaView>
    );
  }

  const validatedTotal =
    validation.subtotalMinor;

  const totalMinor =
    validatedTotal ?? cart.totalMinor;

  const currencyCode =
    validation.currencyCode ??
    cart.currencyCode;

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={screenStyle}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={
              validation.isValidating
            }
            tintColor={colors.labnaGreen}
            colors={[colors.labnaGreen]}
            onRefresh={() => {
              validation.validate().catch(
                () => undefined,
              );
            }}
          />
        }
        contentContainerStyle={styles.content}
      >
        {cart.persistenceFailed ? (
          <StatusBanner
            text={t(
              'cart.persistenceError',
            )}
            icon="save-outline"
            tone="warning"
          />
        ) : null}

        <ValidationBanner />

        {cart.containsUnavailableItems ? (
          <StatusBanner
            text={t(
              'cart.unavailableNotice',
            )}
            icon="warning-outline"
            tone="warning"
          />
        ) : null}

        {cart.lines.map(line => (
          <CartLineCard
            key={line.id}
            line={line}
            verdict={validation.verdictFor(
              line.item.productID,
              line.item.variantID,
            )}
            language={language}
          />
        ))}

        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              {t('cart.units')}
            </Text>

            <Text style={styles.unitsValue}>
              {new Intl.NumberFormat(
                language,
              ).format(cart.totalQuantity)}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>
              {t('cart.total')}
            </Text>

            <PriceText
              minorUnits={totalMinor}
              currencyCode={currencyCode}
            />
          </View>

          {validatedTotal !== null ? (
            <Text style={styles.summaryNote}>
              {t(
                'cart.validation.serverTotal',
              )}
            </Text>
          ) : null}

          {cart.containsUnavailableItems ||
          validation.blockingItems.length ? (
            <Text style={styles.summaryNote}>
              {t(
                'cart.totalExcludesUnavailable',
              )}
            </Text>
          ) : null}
        </View>

        <PrimaryButton
          title={t('cart.reviewOrder')}
          testID="cart.checkout"
          disabled={
            !validation.isCheckoutReady
          }
          onPress={() => {
            navigation.navigate(
              'CheckoutReview',
            );
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function ValidationBanner() {
  const { t } = useTranslation();
  const validation = useCartValidation();

  if (validation.isValidating) {
    return (
      <StatusBanner
        text={t(
          'cart.validation.checking',
        )}
        icon="sync-outline"
        tone="success"
      />
    );
  }

  if (validation.isCheckoutReady) {
    return (
      <StatusBanner
        text={t('cart.validation.ready')}
        icon="checkmark-circle"
        tone="success"
      />
    );
  }

  if (validation.blockingItems.length) {
    return (
      <StatusBanner
        text={t('cart.validation.blocked')}
        icon="close-circle"
        tone="error"
      />
    );
  }

  if (validation.phase === 'failed') {
    return (
      <StatusBanner
        text={t(
          validation.lastErrorIsOffline
            ? 'cart.validation.offline'
            : 'cart.validation.failed',
        )}
        icon="cloud-offline-outline"
        tone="warning"
      />
    );
  }

  return (
    <StatusBanner
      text={t('cart.validation.pending')}
      icon="time-outline"
      tone="warning"
    />
  );
}

type StatusTone =
  | 'success'
  | 'warning'
  | 'error';

type StatusBannerProps = {
  text: string;
  icon: IoniconName;
  tone: StatusTone;
};

function StatusBanner({
  text,
  icon,
  tone,
}: StatusBannerProps) {
  const toneColor =
    tone === 'success'
      ? colors.labnaGreen
      : tone === 'error'
        ? colors.error
        : colors.warning;

  return (
    <View
      testID="cart.validation.banner"
      style={[
        styles.statusBanner,
        tone === 'success'
          ? styles.statusSuccess
          : tone === 'error'
            ? styles.statusError
            : styles.statusWarning,
      ]}
    >
      <Ionicons
        accessible={false}
        name={icon}
        size={21}
        color={toneColor}
      />

      <Text
        style={[
          styles.statusText,
          tone === 'success'
            ? styles.statusTextSuccess
            : tone === 'error'
              ? styles.statusTextError
              : styles.statusTextWarning,
        ]}
      >
        {text}
      </Text>
    </View>
  );
}

type CartLineCardProps = {
  line: CartLine;
  verdict: CartValidationItem | null;
  language: AppLanguage;
};

function CartLineCard({
  line,
  verdict,
  language,
}: CartLineCardProps) {
  const { t } = useTranslation();
  const { setQuantity, remove } = useCart();

  const serverUnitPriceMinor =
    verdict?.unitPriceMinor ?? null;

  const currentUnitPriceMinor =
    serverUnitPriceMinor ??
    line.currentUnitPriceMinor;

  const priceChanged =
    currentUnitPriceMinor !== null &&
    currentUnitPriceMinor !==
      line.item.priceAtAdditionMinor;

  const blockingReason =
    verdict && !verdict.valid
      ? verdict.reason
      : null;

  const lineTotalMinor = verdict
    ? verdict.lineTotalMinor
    : line.currentSubtotalMinor;

  const name = verdict
    ? localizedText(
        verdict.productName,
        language,
      )
    : localizedText(
        line.product?.name ??
          line.item.productName,
        language,
      );

  const variantName = verdict
    ? localizedText(
        verdict.variantLabel,
        language,
      )
    : localizedText(
        line.variant?.label ??
          line.item.variantLabel,
        language,
      );

  return (
    <View
      style={[
        styles.lineCard,
        blockingReason
          ? styles.lineCardBlocked
          : styles.lineCardResting,
      ]}
    >
      <View style={styles.lineHeader}>
        <View style={styles.lineImage}>
          <ProductImage
            url={
              verdict?.imageURL ??
              line.product?.imageURLs[0]
            }
          />
        </View>

        <View style={styles.lineCopy}>
          <Text
            testID={`cart.product.${line.item.productID}`}
            style={styles.lineName}
          >
            {name}
          </Text>

          <Text style={styles.variantName}>
            {variantName}
          </Text>

          <LinePrice
            line={line}
            verdict={verdict}
            currentUnitPriceMinor={
              currentUnitPriceMinor
            }
            priceChanged={priceChanged}
            language={language}
          />

          {blockingReason ? (
            <LineNotice
              text={t(
                reasonTranslationKey(
                  blockingReason,
                ),
              )}
            />
          ) : line.availability !==
            'available' ? (
            <LineNotice
              text={t(
                availabilityTranslationKey(
                  line.availability,
                ),
              )}
            />
          ) : null}

          {verdict?.reason ===
          'insufficient_stock' ? (
            <Text
              testID="cart.line.availableUnits"
              style={styles.lineWarning}
            >
              {t('cart.availableUnits', {
                count:
                  verdict.availableQuantity,
              })}
            </Text>
          ) : null}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(
            'cart.remove',
          )}
          testID={`cart.remove.${line.item.variantID}`}
          hitSlop={4}
          onPress={() => {
            remove(
              line.item.productID,
              line.item.variantID,
            );
          }}
          style={({ pressed }) => [
            styles.removeButton,
            pressed
              ? styles.removeButtonPressed
              : undefined,
          ]}
        >
          <Ionicons
            accessible={false}
            name="trash-outline"
            size={21}
            color={colors.error}
          />
        </Pressable>
      </View>

      <View style={styles.lineFooter}>
        <QuantityStepper
          quantity={line.item.quantity}
          minimum={1}
          maximum={99}
          disabled={
            line.availability !== 'available'
          }
          onChange={quantity => {
            setQuantity(
              line.item.productID,
              line.item.variantID,
              quantity,
            );
          }}
        />

        {lineTotalMinor !== null ? (
          <PriceText
            minorUnits={lineTotalMinor}
            currencyCode={
              verdict?.currencyCode ??
              line.item.currencyCode
            }
          />
        ) : null}
      </View>
    </View>
  );
}

type LinePriceProps = {
  line: CartLine;
  verdict: CartValidationItem | null;
  currentUnitPriceMinor: number | null;
  priceChanged: boolean;
  language: AppLanguage;
};

function LinePrice({
  line,
  verdict,
  currentUnitPriceMinor,
  priceChanged,
  language,
}: LinePriceProps) {
  const { t } = useTranslation();

  if (
    currentUnitPriceMinor !== null &&
    (verdict ||
      line.availability === 'available')
  ) {
    return (
      <View style={styles.priceContainer}>
        <View style={styles.priceRow}>
          {priceChanged ? (
            <Text style={styles.oldPrice}>
              {formatPrice(
                line.item.priceAtAdditionMinor,
                line.item.currencyCode,
                language,
              )}
            </Text>
          ) : null}

          <PriceText
            minorUnits={currentUnitPriceMinor}
            currencyCode={
              verdict?.currencyCode ??
              line.item.currencyCode
            }
          />
        </View>

        {priceChanged ? (
          <Text
            testID="cart.line.priceChanged"
            style={styles.lineWarning}
          >
            {t('cart.priceUpdated')}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <Text style={styles.unavailablePrice}>
      {formatPrice(
        line.item.priceAtAdditionMinor,
        line.item.currencyCode,
        language,
      )}
    </Text>
  );
}

function LineNotice({
  text,
}: {
  text: string;
}) {
  return (
    <View style={styles.lineNotice}>
      <Ionicons
        accessible={false}
        name="alert-circle"
        size={15}
        color={colors.warning}
      />

      <Text style={styles.lineWarning}>
        {text}
      </Text>
    </View>
  );
}

function reasonTranslationKey(
  reason: CartValidationReason,
): string {
  switch (reason) {
    case 'ok':
      return '';
    case 'product_not_found':
      return 'cart.productRemoved';
    case 'variant_not_found':
      return 'cart.variantRemoved';
    case 'unavailable':
      return 'cart.variantUnavailable';
    case 'insufficient_stock':
      return 'cart.insufficientStock';
  }
}

function availabilityTranslationKey(
  availability: CartAvailability,
): string {
  switch (availability) {
    case 'available':
      return '';
    case 'productRemoved':
      return 'cart.productRemoved';
    case 'variantRemoved':
      return 'cart.variantRemoved';
    case 'unavailable':
      return 'cart.variantUnavailable';
  }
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
    gap: spacing.medium,
    padding: spacing.large,
  },

  statusBanner: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
    padding: spacing.medium,
    borderRadius: radii.medium,
  },

  statusSuccess: {
    backgroundColor: colors.green12,
  },

  statusWarning: {
    backgroundColor: colors.warning10,
  },

  statusError: {
    backgroundColor: colors.error10,
  },

  statusText: {
    ...typography.body,
    flex: 1,
    textAlign: 'auto',
  },

  statusTextSuccess: {
    color: colors.labnaGreen,
  },

  statusTextWarning: {
    color: colors.warning,
  },

  statusTextError: {
    color: colors.error,
  },

  lineCard: {
    gap: spacing.medium,
    padding: spacing.medium,
    borderRadius: radii.large,
    borderWidth: 1,
    backgroundColor: colors.white,
  },

  lineCardResting: {
    borderColor: colors.labnaBorder,
  },

  lineCardBlocked: {
    borderColor: colors.error50,
  },

  lineHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.medium,
  },

  lineImage: {
    width: 88,
    height: 88,
    overflow: 'hidden',
    borderRadius: radii.medium,
  },

  lineCopy: {
    flex: 1,
    minWidth: 0,
    gap: spacing.extraSmall,
  },

  lineName: {
    ...typography.headline,
    color: colors.labnaInk,
    textAlign: 'auto',
  },

  variantName: {
    ...typography.body,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },

  priceContainer: {
    alignItems: 'flex-start',
    gap: spacing.extraSmall,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
  },

  oldPrice: {
    ...typography.body,
    color: colors.labnaMuted,
    textDecorationLine: 'line-through',
  },

  unavailablePrice: {
    ...typography.price,
    color: colors.labnaMuted,
    textDecorationLine: 'line-through',
    textAlign: 'auto',
  },

  lineNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.extraSmall,
  },

  lineWarning: {
    ...typography.caption,
    flexShrink: 1,
    color: colors.warning,
    textAlign: 'auto',
  },

  removeButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },

  removeButtonPressed: {
    backgroundColor: colors.error10,
  },

  lineFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },

  summary: {
    gap: spacing.medium,
    padding: spacing.large,
    borderRadius: radii.large,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },

  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },

  summaryLabel: {
    ...typography.body,
    color: colors.labnaInk,
  },

  unitsValue: {
    ...typography.body,
    color: colors.labnaInk,
    fontVariant: ['tabular-nums'],
  },

  totalLabel: {
    ...typography.headline,
    color: colors.labnaInk,
  },

  summaryNote: {
    ...typography.caption,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
});
