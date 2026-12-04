import React, {
  useEffect,
} from 'react';

import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Ionicons,
} from '@react-native-vector-icons/ionicons/static';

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
  Order,
  OrderItem,
  OrderStatus,
} from '@src/api/contracts/orders';

import {
  PriceText,
} from '@src/components/catalog';

import {
  ErrorState,
  LoadingState,
} from '@src/components/states/ScreenStates';

import {
  useAuth,
} from '@src/features/auth/AuthContext';

import {
  formatPrice,
  localizedText,
} from '@src/features/catalog/catalogFormatting';

import {
  useOrders,
} from '@src/features/orders';

import {
  OrderStatusBadge,
  orderStatusIcon,
} from '@src/features/orders/components';

import {
  cancelErrorTranslationKey,
  formatOrderDate,
  orderErrorTranslationKey,
  orderStatusTranslationKey,
  paymentMethodTranslationKey,
  paymentStatusTranslationKey,
} from '@src/features/orders/orderFormatting';

import type {
  AppLanguage,
} from '@src/i18n';

import type {
  MoreStackParamList,
} from '@src/navigation/navigationTypes';

import {
  colors,
  radii,
  spacing,
  typography,
} from '@src/theme';

type OrderDetailScreenProps =
  NativeStackScreenProps<
    MoreStackParamList,
    'OrderDetail'
  >;

export function OrderDetailScreen({
  navigation,
  route,
}: OrderDetailScreenProps) {
  const { t, i18n } = useTranslation();
  const auth = useAuth();
  const store = useOrders();
  const loadDetail = store.loadDetail;
  const orderId = route.params.orderId;
  const order = store.details[orderId] ?? null;
  const isLoading =
    store.detailLoading[orderId] === true;
  const error = store.detailErrors[orderId] ?? null;

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  useEffect(() => {
    loadDetail(orderId)
      .catch(() => undefined);
  }, [loadDetail, orderId]);

  useEffect(() => {
    if (auth.status === 'unauthenticated') {
      navigation.goBack();
    }
  }, [auth.status, navigation]);

  function confirmCancellation(currentOrder: Order) {
    store.clearCancelError();

    Alert.alert(
      t('orders.cancel.confirmTitle'),
      t('orders.cancel.confirmMessage', {
        orderNumber: currentOrder.orderNumber,
      }),
      [
        {
          text: t('orders.cancel.dismissAction'),
          style: 'cancel',
        },
        {
          text: t('orders.cancel.confirmAction'),
          style: 'destructive',
          onPress: () => {
            store
              .cancel(currentOrder.id)
              .catch(() => undefined);
          },
        },
      ],
    );
  }

  if (!order && isLoading) {
    return (
      <View testID="orders.detail.loading" style={styles.state}>
        <LoadingState title={t('orders.loading')} />
      </View>
    );
  }

  if (!order && error) {
    return (
      <View testID="orders.detail.error" style={styles.state}>
        <ErrorState
          title={t('data.error.title')}
          message={t(orderErrorTranslationKey(error))}
          retryTitle={t('data.retry')}
          onRetry={() => {
            store
              .loadDetail(orderId, true)
              .catch(() => undefined);
          }}
        />
      </View>
    );
  }

  if (!order) {
    return (
      <View testID="orders.detail.loading" style={styles.state}>
        <LoadingState title={t('orders.loading')} />
      </View>
    );
  }

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={[
        styles.screen,
        language === 'ar'
          ? styles.screenRTL
          : styles.screenLTR,
      ]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            tintColor={colors.labnaGreen}
            colors={[colors.labnaGreen]}
            onRefresh={() => {
              store
                .loadDetail(orderId, true)
                .catch(() => undefined);
            }}
          />
        }
        contentContainerStyle={styles.content}
      >
        <OrderHeader
          order={order}
          language={language}
        />

        <StatusSection
          order={order}
          language={language}
        />

        <ItemsSection
          order={order}
          language={language}
        />

        <TotalsSection order={order} />

        <PaymentSection order={order} />

        <AddressSection order={order} />

        {store.cancelError ? (
          <View
            testID="orders.cancel.error"
            style={styles.warningNotice}
          >
            <Ionicons
              accessible={false}
              name="warning-outline"
              size={20}
              color={colors.warning}
            />

            <Text style={styles.warningText}>
              {t(
                cancelErrorTranslationKey(
                  store.cancelError,
                ),
              )}
            </Text>
          </View>
        ) : null}

        {order.status === 'pending' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(
              'orders.cancel.action',
            )}
            accessibilityState={{
              disabled:
                store.cancellingOrderId === order.id,
              busy:
                store.cancellingOrderId === order.id,
            }}
            disabled={
              store.cancellingOrderId === order.id
            }
            testID="orders.cancel.action"
            onPress={() => {
              confirmCancellation(order);
            }}
            style={({ pressed }) => [
              styles.cancelButton,
              pressed
                ? styles.cancelButtonPressed
                : undefined,
            ]}
          >
            {store.cancellingOrderId === order.id ? (
              <>
                <ActivityIndicator
                  accessible={false}
                  size="small"
                  color={colors.error}
                />
                <Text style={styles.cancelText}>
                  {t('orders.cancel.progress')}
                </Text>
              </>
            ) : (
              <Text style={styles.cancelText}>
                {t('orders.cancel.action')}
              </Text>
            )}
          </Pressable>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function OrderHeader({
  order,
  language,
}: {
  order: Order;
  language: AppLanguage;
}) {
  const { t } = useTranslation();

  return (
    <View style={styles.card}>
      <Text style={styles.captionText}>
        {t('orders.detail.number')}
      </Text>

      <Text
        selectable
        testID="orders.detail.orderNumber"
        style={styles.orderNumber}
      >
        {order.orderNumber}
      </Text>

      <View style={styles.iconTextRow}>
        <Ionicons
          accessible={false}
          name="calendar-outline"
          size={18}
          color={colors.labnaMuted}
        />

        <Text
          testID="orders.detail.createdAt"
          style={styles.bodyMuted}
        >
          {formatOrderDate(
            order.createdAt,
            language,
            true,
          )}
        </Text>
      </View>
    </View>
  );
}

function StatusSection({
  order,
  language,
}: {
  order: Order;
  language: AppLanguage;
}) {
  const { t } = useTranslation();

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>
        {t('orders.detail.status')}
      </Text>

      <View testID="orders.detail.currentStatus">
        <OrderStatusBadge status={order.status} />
      </View>

      <View style={styles.divider} />

      {order.statusHistory.length ? (
        order.statusHistory.map((event, index) => (
          <TimelineRow
            key={`${event.status}:${event.at}:${index}`}
            status={event.status}
            at={event.at}
            byStaff={event.actorID !== null}
            language={language}
            isLast={
              index === order.statusHistory.length - 1
            }
          />
        ))
      ) : (
        <Text
          testID="orders.detail.noTimeline"
          style={styles.captionText}
        >
          {t('orders.detail.noTimeline')}
        </Text>
      )}
    </View>
  );
}

function TimelineRow({
  status,
  at,
  byStaff,
  language,
  isLast,
}: {
  status: OrderStatus;
  at: string;
  byStaff: boolean;
  language: AppLanguage;
  isLast: boolean;
}) {
  const { t } = useTranslation();

  return (
    <View
      testID={`orders.timeline.${status}`}
      style={styles.timelineRow}
    >
      <View style={styles.timelineIndicator}>
        <View style={styles.timelineIcon}>
          <Ionicons
            accessible={false}
            name={orderStatusIcon(status)}
            size={14}
            color={
              status === 'cancelled'
                ? colors.error
                : colors.labnaGreen
            }
          />
        </View>

        {!isLast ? (
          <View style={styles.timelineLine} />
        ) : null}
      </View>

      <View style={styles.timelineCopy}>
        <Text style={styles.bodyText}>
          {t(orderStatusTranslationKey(status))}
        </Text>

        <Text style={styles.captionText}>
          {formatOrderDate(at, language)}
        </Text>

        {byStaff ? (
          <Text style={styles.captionText}>
            {t('orders.detail.byStaff')}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

function ItemsSection({
  order,
  language,
}: {
  order: Order;
  language: AppLanguage;
}) {
  const { t } = useTranslation();

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>
        {t('orders.items')}
      </Text>

      {order.items.map((item, index) => (
        <React.Fragment
          key={`${item.variantID}:${index}`}
        >
          <OrderItemRow
            item={item}
            order={order}
            language={language}
          />

          {index < order.items.length - 1 ? (
            <View style={styles.divider} />
          ) : null}
        </React.Fragment>
      ))}
    </View>
  );
}

function OrderItemRow({
  item,
  order,
  language,
}: {
  item: OrderItem;
  order: Order;
  language: AppLanguage;
}) {
  return (
    <View
      testID={`orders.item.${item.variantID}`}
      style={styles.itemRow}
    >
      <View style={styles.itemCopy}>
        <Text style={styles.itemTitle}>
          {localizedText(item.productName, language)}
        </Text>

        <Text style={styles.captionText}>
          {localizedText(item.variantLabel, language)} ×{' '}
          {item.quantity}
        </Text>
      </View>

      <View style={styles.itemPrice}>
        <PriceText
          minorUnits={item.lineTotalMinor}
          currencyCode={order.currencyCode}
        />

        <Text style={styles.captionText}>
          {formatPrice(
            item.unitPriceMinor,
            order.currencyCode,
            language,
          )}
        </Text>
      </View>
    </View>
  );
}

function TotalsSection({ order }: { order: Order }) {
  const { t } = useTranslation();

  return (
    <View style={styles.card}>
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

      {order.discountMinor > 0 ? (
        <>
          <TotalRow
            label={t('checkout.total.discount')}
            minorUnits={-order.discountMinor}
            currencyCode={order.currencyCode}
            color={colors.labnaGreen}
          />

          <Text style={styles.discountText}>
            {t('checkout.total.discountCoupon', {
              coupon: order.couponCode,
            })}
          </Text>
        </>
      ) : null}

      <View style={styles.divider} />

      <View
        testID="orders.detail.total"
        style={styles.totalRow}
      >
        <Text style={styles.totalTitle}>
          {t('checkout.total.payable')}
        </Text>

        <PriceText
          minorUnits={order.totalMinor}
          currencyCode={order.currencyCode}
        />
      </View>
    </View>
  );
}

function TotalRow({
  label,
  minorUnits,
  currencyCode,
  color = colors.labnaInk,
}: {
  label: string;
  minorUnits: number;
  currencyCode: string;
  color?: string;
}) {
  return (
    <View style={styles.totalRow}>
      <Text style={[styles.bodyText, { color }]}>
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

function PaymentSection({ order }: { order: Order }) {
  const { t } = useTranslation();

  return (
    <View
      testID="orders.detail.payment"
      style={styles.card}
    >
      <Text style={styles.sectionTitle}>
        {t('orders.detail.payment')}
      </Text>

      <DetailRow
        label={t('checkout.payment.title')}
        value={t(
          paymentMethodTranslationKey(
            order.payment.method,
          ),
        )}
      />

      <DetailRow
        label={t('orders.detail.paymentStatus')}
        value={t(
          paymentStatusTranslationKey(
            order.payment.status,
          ),
        )}
      />
    </View>
  );
}

function AddressSection({ order }: { order: Order }) {
  const { t } = useTranslation();
  const mainLine = [
    order.address.city,
    order.address.area,
    order.address.street,
    order.address.building,
  ]
    .filter(Boolean)
    .join(', ');
  const extras = [
    order.address.floor,
    order.address.apartment,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View
      testID="orders.detail.address"
      style={styles.card}
    >
      <Text style={styles.sectionTitle}>
        {t('checkout.address.title')}
      </Text>

      <Text style={styles.bodyText}>{mainLine}</Text>

      {extras ? (
        <Text style={styles.captionText}>{extras}</Text>
      ) : null}

      {order.address.notes ? (
        <Text style={styles.captionText}>
          {order.address.notes}
        </Text>
      ) : null}
    </View>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.bodyMuted}>{label}</Text>
      <Text style={styles.bodyText}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  state: { flex: 1 },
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
  card: {
    gap: spacing.small,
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
  orderNumber: {
    ...typography.title,
    color: colors.labnaInk,
    fontVariant: ['tabular-nums'],
    textAlign: 'auto',
  },
  iconTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
  },
  bodyText: {
    ...typography.body,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  bodyMuted: {
    ...typography.body,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  captionText: {
    ...typography.caption,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.extraSmall,
    backgroundColor: colors.labnaBorder,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.medium,
  },
  timelineIndicator: {
    width: 24,
    alignItems: 'center',
  },
  timelineIcon: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.labnaMint,
  },
  timelineLine: {
    width: 2,
    height: 28,
    backgroundColor: colors.labnaBorder,
  },
  timelineCopy: {
    flex: 1,
    gap: 2,
    paddingBottom: spacing.small,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },
  itemCopy: {
    flex: 1,
    gap: spacing.extraSmall,
  },
  itemTitle: {
    ...typography.headline,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  itemPrice: {
    alignItems: 'flex-end',
    gap: 2,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },
  totalTitle: {
    ...typography.title,
    flexShrink: 1,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  discountText: {
    ...typography.caption,
    color: colors.labnaGreen,
    textAlign: 'auto',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },
  warningNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.small,
    padding: spacing.medium,
    borderRadius: radii.medium,
    backgroundColor: colors.warning10,
  },
  warningText: {
    ...typography.body,
    flex: 1,
    color: colors.warning,
    textAlign: 'auto',
  },
  cancelButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.small,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.error50,
    backgroundColor: colors.white,
  },
  cancelButtonPressed: {
    backgroundColor: colors.error10,
  },
  cancelText: {
    ...typography.headline,
    color: colors.error,
  },
});
