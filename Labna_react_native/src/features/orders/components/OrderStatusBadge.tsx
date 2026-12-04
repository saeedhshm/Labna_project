import React from 'react';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Ionicons,
} from '@react-native-vector-icons/ionicons/static';

import {
  useTranslation,
} from 'react-i18next';

import type {
  OrderStatus,
} from '@src/api/contracts/orders';

import {
  colors,
  spacing,
  typography,
} from '@src/theme';

import {
  orderStatusTranslationKey,
} from '@src/features/orders/orderFormatting';

type IoniconName = React.ComponentProps<
  typeof Ionicons
>['name'];

export function OrderStatusBadge({
  status,
}: {
  status: OrderStatus;
}) {
  const { t } = useTranslation();
  const presentation = statusPresentation(status);

  return (
    <View
      accessible
      accessibilityLabel={t(
        orderStatusTranslationKey(status),
      )}
      testID={`orders.status.${status}`}
      style={[
        styles.badge,
        {
          backgroundColor: presentation.background,
        },
      ]}
    >
      <Ionicons
        accessible={false}
        name={presentation.icon}
        size={14}
        color={presentation.tint}
      />

      <Text
        accessible={false}
        style={[
          styles.text,
          { color: presentation.tint },
        ]}
      >
        {t(orderStatusTranslationKey(status))}
      </Text>
    </View>
  );
}

export function orderStatusIcon(
  status: OrderStatus,
): IoniconName {
  return statusPresentation(status).icon;
}

function statusPresentation(status: OrderStatus): {
  icon: IoniconName;
  tint: string;
  background: string;
} {
  switch (status) {
    case 'pending':
      return {
        icon: 'time-outline',
        tint: colors.labnaInk,
        background: colors.black08,
      };
    case 'confirmed':
      return {
        icon: 'checkmark-circle-outline',
        tint: colors.labnaInk,
        background: colors.black08,
      };
    case 'preparing':
      return {
        icon: 'sync-outline',
        tint: colors.labnaGreen,
        background: colors.labnaMint,
      };
    case 'ready':
      return {
        icon: 'cube-outline',
        tint: colors.labnaGreen,
        background: colors.labnaMint,
      };
    case 'out_for_delivery':
      return {
        icon: 'car-outline',
        tint: colors.labnaGreen,
        background: colors.labnaMint,
      };
    case 'completed':
      return {
        icon: 'checkmark-done-circle-outline',
        tint: colors.labnaGreen,
        background: colors.labnaMint,
      };
    case 'cancelled':
      return {
        icon: 'close-circle-outline',
        tint: colors.error,
        background: colors.error10,
      };
  }
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.extraSmall,
    paddingHorizontal: spacing.small,
    paddingVertical: spacing.extraSmall,
    borderRadius: 999,
  },
  text: {
    ...typography.caption,
  },
});
