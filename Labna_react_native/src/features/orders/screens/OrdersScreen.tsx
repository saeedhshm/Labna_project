import React, {
  useEffect,
  useRef,
} from 'react';

import {
  ActivityIndicator,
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
} from '@src/api/contracts/orders';

import {
  PriceText,
} from '@src/components/catalog';

import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@src/components/states/ScreenStates';

import {
  useAuth,
} from '@src/features/auth/AuthContext';

import {
  useOrders,
} from '@src/features/orders';

import {
  OrderStatusBadge,
} from '@src/features/orders/components';

import {
  formatOrderDate,
  orderErrorTranslationKey,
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

type OrdersScreenProps =
  NativeStackScreenProps<
    MoreStackParamList,
    'Orders'
  >;

export function OrdersScreen({
  navigation,
  route,
}: OrdersScreenProps) {
  const { t, i18n } = useTranslation();
  const auth = useAuth();
  const store = useOrders();
  const loadIfNeeded = store.loadIfNeeded;
  const revealedPendingOrder = useRef(false);

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  useEffect(() => {
    loadIfNeeded().catch(
      () => undefined,
    );
  }, [loadIfNeeded]);

  useEffect(() => {
    const pendingOrderId =
      route.params?.pendingOrderId;

    if (
      !pendingOrderId ||
      revealedPendingOrder.current ||
      store.phase !== 'loaded'
    ) {
      return;
    }

    revealedPendingOrder.current = true;
    navigation.setParams({
      pendingOrderId: undefined,
    });

    const order = store.orders.find(
      item =>
        item.id === pendingOrderId ||
        item.orderNumber === pendingOrderId,
    );

    if (order) {
      navigation.navigate('OrderDetail', {
        orderId: order.id,
      });
    }
  }, [
    navigation,
    route.params?.pendingOrderId,
    store.orders,
    store.phase,
  ]);

  useEffect(() => {
    if (auth.status === 'unauthenticated') {
      navigation.goBack();
    }
  }, [auth.status, navigation]);

  if (
    !store.orders.length &&
    (store.phase === 'idle' ||
      store.phase === 'loading')
  ) {
    return (
      <LoadingState title={t('orders.loading')} />
    );
  }

  if (
    !store.orders.length &&
    store.phase === 'failed'
  ) {
    return (
      <View
        testID="orders.error"
        style={styles.stateContainer}
      >
        <ErrorState
          title={t('data.error.title')}
          message={t(
            orderErrorTranslationKey(
              store.lastError,
            ),
          )}
          retryTitle={t('data.retry')}
          onRetry={() => {
            store.load().catch(() => undefined);
          }}
        />
      </View>
    );
  }

  if (!store.orders.length) {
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
          alwaysBounceVertical
          refreshControl={
            <RefreshControl
              refreshing={store.phase === 'loading'}
              tintColor={colors.labnaGreen}
              colors={[colors.labnaGreen]}
              onRefresh={() => {
                store.load().catch(
                  () => undefined,
                );
              }}
            />
          }
          contentContainerStyle={
            styles.emptyContent
          }
        >
          <View
            testID="orders.empty"
            style={styles.stateContainer}
          >
            <EmptyState
              title={t('orders.empty.title')}
              message={t('orders.empty.message')}
              icon="cube-outline"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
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
            refreshing={store.phase === 'loading'}
            tintColor={colors.labnaGreen}
            colors={[colors.labnaGreen]}
            onRefresh={() => {
              store.load().catch(() => undefined);
            }}
          />
        }
        contentContainerStyle={styles.content}
      >
        {store.lastError ? (
          <View
            testID="orders.error"
            style={styles.errorNotice}
          >
            <Ionicons
              accessible={false}
              name="alert-circle-outline"
              size={20}
              color={colors.error}
            />

            <Text style={styles.errorText}>
              {t(
                orderErrorTranslationKey(
                  store.lastError,
                ),
              )}
            </Text>
          </View>
        ) : null}

        <View style={styles.listCard}>
          {store.orders.map((order, index) => (
            <React.Fragment key={order.id}>
              <OrderRow
                order={order}
                language={language}
                onPress={() => {
                  navigation.navigate('OrderDetail', {
                    orderId: order.id,
                  });
                }}
              />

              {index < store.orders.length - 1 ? (
                <View style={styles.divider} />
              ) : null}
            </React.Fragment>
          ))}

          {store.nextCursor ? (
            <>
              <View style={styles.divider} />

              {store.phase === 'loadingMore' ? (
                <ActivityIndicator
                  accessibilityLabel={t(
                    'orders.loading',
                  )}
                  testID="orders.loadingMore"
                  color={colors.labnaGreen}
                  style={styles.loadMore}
                />
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t(
                    'orders.loadMore',
                  )}
                  testID="orders.loadMore"
                  onPress={() => {
                    store
                      .loadMore()
                      .catch(() => undefined);
                  }}
                  style={({ pressed }) => [
                    styles.loadMore,
                    pressed
                      ? styles.loadMorePressed
                      : undefined,
                  ]}
                >
                  <Text style={styles.loadMoreText}>
                    {t('orders.loadMore')}
                  </Text>
                </Pressable>
              )}
            </>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function OrderRow({
  order,
  language,
  onPress,
}: {
  order: Order;
  language: AppLanguage;
  onPress: () => void;
}) {
  const { t } = useTranslation();

  return (
    <Pressable
      accessibilityRole="button"
      testID={`orders.row.${order.id}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.orderRow,
        pressed ? styles.orderRowPressed : undefined,
      ]}
    >
      <View style={styles.orderTopRow}>
        <Text
          selectable
          style={styles.orderNumber}
        >
          {order.orderNumber}
        </Text>

        <OrderStatusBadge status={order.status} />
      </View>

      <Text style={styles.captionText}>
        {order.items.length} {t('orders.items')}
      </Text>

      <View style={styles.orderBottomRow}>
        <Text style={styles.captionText}>
          {formatOrderDate(
            order.createdAt,
            language,
          )}
        </Text>

        <PriceText
          minorUnits={order.totalMinor}
          currencyCode={order.currencyCode}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream45,
  },
  screenLTR: { direction: 'ltr' },
  screenRTL: { direction: 'rtl' },
  stateContainer: { flex: 1 },
  emptyContent: { flexGrow: 1 },
  content: {
    gap: spacing.medium,
    padding: spacing.medium,
    paddingBottom: spacing.extraLarge,
  },
  errorNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.small,
    padding: spacing.medium,
    borderRadius: radii.medium,
    backgroundColor: colors.error10,
  },
  errorText: {
    ...typography.body,
    flex: 1,
    color: colors.error,
    textAlign: 'auto',
  },
  listCard: {
    overflow: 'hidden',
    borderRadius: radii.large,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: spacing.medium,
    backgroundColor: colors.labnaBorder,
  },
  orderRow: {
    gap: spacing.small,
    padding: spacing.medium,
  },
  orderRowPressed: {
    backgroundColor: colors.cream55,
  },
  orderTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.small,
  },
  orderBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },
  orderNumber: {
    ...typography.headline,
    flexShrink: 1,
    color: colors.labnaInk,
    fontVariant: ['tabular-nums'],
    textAlign: 'auto',
  },
  captionText: {
    ...typography.caption,
    flexShrink: 1,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  loadMore: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadMorePressed: {
    backgroundColor: colors.cream55,
  },
  loadMoreText: {
    ...typography.body,
    color: colors.labnaGreen,
  },
});
