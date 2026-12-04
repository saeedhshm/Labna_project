import React, {
  useEffect,
  useState,
} from 'react';

import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Ionicons,
} from '@react-native-vector-icons/ionicons/static';

import type {
  BottomTabNavigationProp,
} from '@react-navigation/bottom-tabs';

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
  ordersApi,
} from '@src/api/ordersApi';

import type {
  Order,
  OrderStatus,
} from '@src/api/contracts/orders';

import type {
  PaymentMethod,
} from '@src/api/contracts/checkout';

import {
  PrimaryButton,
  SecondaryButton,
} from '@src/components/buttons';

import {
  PriceText,
} from '@src/components/catalog';

import {
  ErrorState,
  LoadingState,
} from '@src/components/states/ScreenStates';

import {
  ApiError,
} from '@src/core/api/ApiError';

import {
  useAuth,
} from '@src/features/auth/AuthContext';

import {
  localizedText,
} from '@src/features/catalog/catalogFormatting';

import type {
  AppLanguage,
} from '@src/i18n';

import type {
  CartStackParamList,
  MainTabParamList,
} from '@src/navigation/navigationTypes';

import {
  colors,
  radii,
  spacing,
  typography,
} from '@src/theme';

type OrderSuccessScreenProps =
  NativeStackScreenProps<
    CartStackParamList,
    'OrderSuccess'
  >;

type MainTabNavigation =
  BottomTabNavigationProp<MainTabParamList>;

type LoadFailureKey =
  | 'orders.error.notFound'
  | 'data.error.offline'
  | 'orders.error.server'
  | 'checkout.error.sessionExpired';

const freshTabRoutes: Array<{
  name: keyof MainTabParamList;
}> = [
  { name: 'HomeTab' },
  { name: 'CatalogTab' },
  { name: 'CartTab' },
  { name: 'MoreTab' },
];

export function OrderSuccessScreen({
  navigation,
  route,
}: OrderSuccessScreenProps) {
  const { t, i18n } = useTranslation();
  const { logout } = useAuth();

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const isArabic = language === 'ar';
  const [order, setOrder] =
    useState<Order | null>(null);

  const [failureKey, setFailureKey] =
    useState<LoadFailureKey | null>(null);

  const [reloadID, setReloadID] =
    useState(0);

  useEffect(
    () =>
      navigation.addListener(
        'beforeRemove',
        event => {
          if (
            event.data.action.type ===
              'GO_BACK' ||
            event.data.action.type === 'POP'
          ) {
            event.preventDefault();
          }
        },
      ),
    [navigation],
  );

  useEffect(() => {
    const controller = new AbortController();

    setOrder(null);
    setFailureKey(null);

    ordersApi
      .getMyOrder(
        route.params.orderId,
        controller.signal,
      )
      .then(response => {
        if (!controller.signal.aborted) {
          setOrder(response.data);
        }
      })
      .catch(async error => {
        if (controller.signal.aborted) {
          return;
        }

        const key = orderLoadFailureKey(error);
        setFailureKey(key);

        if (
          error instanceof ApiError &&
          error.status === 401
        ) {
          await logout();
        }
      });

    return () => {
      controller.abort();
    };
  }, [
    logout,
    reloadID,
    route.params.orderId,
  ]);

  function finishAt(
    tab: 'HomeTab' | 'CatalogTab',
  ) {
    const parent =
      navigation.getParent<MainTabNavigation>();

    if (!parent) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Cart' }],
      });
      return;
    }

    parent.reset({
      index: tab === 'HomeTab' ? 0 : 1,
      routes: freshTabRoutes,
    });
  }

  if (!order && !failureKey) {
    return (
      <LoadingState
        title={t('orders.loading')}
      />
    );
  }

  if (!order && failureKey) {
    return (
      <ErrorState
        title={t('data.error.title')}
        message={t(failureKey)}
        retryTitle={t('data.retry')}
        onRetry={() => {
          setReloadID(current => current + 1);
        }}
      />
    );
  }

  if (!order) {
    return null;
  }

  const couponApplied =
    order.discountMinor > 0;

  const couponIgnored =
    Boolean(order.couponCode.trim()) &&
    order.discountMinor === 0;

  const addressLine = [
    order.address.city,
    order.address.area,
    order.address.street,
    order.address.building,
  ]
    .filter(Boolean)
    .join(', ');

  const addressDetails = [
    order.address.floor,
    order.address.apartment,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={[
        styles.screen,
        isArabic
          ? styles.screenRTL
          : styles.screenLTR,
      ]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.successHeader}>
          <Ionicons
            accessible={false}
            name="checkmark-circle"
            size={72}
            color={colors.labnaGreen}
          />

          <Text
            testID="checkout.success"
            style={styles.heading}
          >
            {t('success.heading')}
          </Text>
        </View>

        <View style={styles.referenceCard}>
          <Text style={styles.captionText}>
            {t('success.reference')}
          </Text>

          <Text
            selectable
            testID="success.reference"
            style={styles.referenceNumber}
          >
            {order.orderNumber}
          </Text>

          <Text
            testID="success.linkedAccount"
            style={styles.centeredCaption}
          >
            {t('success.linkedAccount')}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            {t('success.summary')}
          </Text>

          {order.items.map((item, index) => (
            <React.Fragment
              key={`${item.productID}:${item.variantID}`}
            >
              <View style={styles.orderLine}>
                <View style={styles.orderCopy}>
                  <Text style={styles.lineTitle}>
                    {localizedText(
                      item.productName,
                      language,
                    )}
                  </Text>

                  <Text style={styles.captionText}>
                    {t('success.itemQuantity', {
                      variant: localizedText(
                        item.variantLabel,
                        language,
                      ),
                      count: item.quantity,
                    })}
                  </Text>
                </View>

                <PriceText
                  minorUnits={item.lineTotalMinor}
                  currencyCode={order.currencyCode}
                />
              </View>

              {index < order.items.length - 1 ? (
                <View style={styles.divider} />
              ) : null}
            </React.Fragment>
          ))}

          <View style={styles.divider} />

          <TotalRow
            label={t('checkout.total.items')}
            minorUnits={order.subtotalMinor}
            currencyCode={order.currencyCode}
          />

          <TotalRow
            label={t('checkout.total.delivery')}
            minorUnits={order.deliveryFeeMinor}
            currencyCode={order.currencyCode}
          />

          {couponApplied ? (
            <>
              <TotalRow
                label={t('checkout.total.discount')}
                minorUnits={-order.discountMinor}
                currencyCode={order.currencyCode}
                color={colors.labnaGreen}
              />

              <Text style={styles.couponApplied}>
                {t(
                  'checkout.total.discountCoupon',
                  { coupon: order.couponCode },
                )}
              </Text>
            </>
          ) : null}

          {couponIgnored ? (
            <>
              <TotalRow
                label={t('checkout.total.discount')}
                minorUnits={0}
                currencyCode={order.currencyCode}
              />

              <Text
                testID="success.couponIgnored"
                style={styles.couponIgnored}
              >
                {t(
                  'checkout.total.couponIgnored',
                  { coupon: order.couponCode },
                )}
              </Text>
            </>
          ) : null}

          <View style={styles.divider} />

          <View
            testID="success.total"
            style={styles.totalRow}
          >
            <Text style={styles.payableTitle}>
              {t('checkout.total.payable')}
            </Text>

            <PriceText
              minorUnits={order.totalMinor}
              currencyCode={order.currencyCode}
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            {t('checkout.address.title')}
          </Text>

          <Text style={styles.bodyText}>
            {addressLine}
          </Text>

          {addressDetails ? (
            <Text style={styles.captionText}>
              {addressDetails}
            </Text>
          ) : null}

          {order.address.notes ? (
            <Text style={styles.captionText}>
              {order.address.notes}
            </Text>
          ) : null}

          <View style={styles.divider} />

          <DetailRow
            label={t('checkout.payment.title')}
            value={t(
              paymentTranslationKey(
                order.payment.method,
              ),
            )}
            emphasized
          />

          <DetailRow
            label={t('success.status')}
            value={t(
              statusTranslationKey(order.status),
            )}
            valueTestID="success.status"
          />
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            title={t('success.home')}
            testID="success.home"
            onPress={() => {
              finishAt('HomeTab');
            }}
          />

          <SecondaryButton
            title={t('success.products')}
            testID="success.products"
            onPress={() => {
              finishAt('CatalogTab');
            }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function TotalRow({
  label,
  minorUnits,
  currencyCode,
  color,
}: {
  label: string;
  minorUnits: number;
  currencyCode: string;
  color?: string;
}) {
  return (
    <View style={styles.totalRow}>
      <Text
        style={[
          styles.bodyText,
          color ? { color } : undefined,
        ]}
      >
        {label}
      </Text>

      <PriceText
        minorUnits={minorUnits}
        currencyCode={currencyCode}
        color={color}
      />
    </View>
  );
}

function DetailRow({
  label,
  value,
  emphasized = false,
  valueTestID,
}: {
  label: string;
  value: string;
  emphasized?: boolean;
  valueTestID?: string;
}) {
  return (
    <View style={styles.detailRow}>
      <Text
        style={
          emphasized
            ? styles.sectionTitle
            : styles.captionText
        }
      >
        {label}
      </Text>

      <Text
        testID={valueTestID}
        style={styles.bodyText}
      >
        {value}
      </Text>
    </View>
  );
}

function paymentTranslationKey(
  method: PaymentMethod,
): string {
  return method === 'cash_on_delivery'
    ? 'checkout.payment.cod'
    : 'checkout.payment.card';
}

function statusTranslationKey(
  status: OrderStatus,
): string {
  switch (status) {
    case 'pending':
      return 'checkout.status.pending';
    case 'confirmed':
      return 'checkout.status.confirmed';
    case 'preparing':
      return 'checkout.status.preparing';
    case 'ready':
      return 'checkout.status.ready';
    case 'out_for_delivery':
      return 'checkout.status.outForDelivery';
    case 'completed':
      return 'checkout.status.completed';
    case 'cancelled':
      return 'checkout.status.cancelled';
  }
}

function orderLoadFailureKey(
  error: unknown,
): LoadFailureKey {
  if (!(error instanceof ApiError)) {
    return 'orders.error.server';
  }

  if (error.status === 401) {
    return 'checkout.error.sessionExpired';
  }

  if (
    error.status === 404 ||
    error.code === 'ORDER_NOT_FOUND'
  ) {
    return 'orders.error.notFound';
  }

  if (
    error.status === 0 ||
    error.code === 'NETWORK_ERROR'
  ) {
    return 'data.error.offline';
  }

  return 'orders.error.server';
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream25,
  },
  screenLTR: { direction: 'ltr' },
  screenRTL: { direction: 'rtl' },
  content: {
    gap: spacing.large,
    padding: spacing.large,
    paddingBottom: spacing.extraLarge,
  },
  successHeader: {
    alignItems: 'center',
    gap: spacing.medium,
  },
  heading: {
    ...typography.title,
    color: colors.labnaInk,
    textAlign: 'center',
  },
  referenceCard: {
    alignItems: 'center',
    gap: spacing.extraSmall,
    padding: spacing.medium,
    borderRadius: radii.medium,
    backgroundColor: colors.labnaMint,
  },
  referenceNumber: {
    ...typography.headline,
    color: colors.labnaInk,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  centeredCaption: {
    ...typography.caption,
    color: colors.labnaMuted,
    textAlign: 'center',
  },
  card: {
    gap: spacing.medium,
    padding: spacing.medium,
    borderRadius: radii.large,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },
  sectionTitle: {
    ...typography.brand,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  orderLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.medium,
  },
  orderCopy: {
    flex: 1,
    minWidth: 0,
    gap: spacing.extraSmall,
  },
  lineTitle: {
    ...typography.headline,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  bodyText: {
    ...typography.body,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  captionText: {
    ...typography.caption,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.labnaBorder,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },
  payableTitle: {
    ...typography.title,
    flex: 1,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  couponApplied: {
    ...typography.caption,
    color: colors.labnaGreen,
    textAlign: 'auto',
  },
  couponIgnored: {
    ...typography.caption,
    color: colors.warning,
    textAlign: 'auto',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },
  actions: {
    gap: spacing.small,
  },
});
