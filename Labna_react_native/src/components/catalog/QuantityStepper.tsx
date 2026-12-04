import React from 'react';

import {
  Pressable,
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

import {
  colors,
  spacing,
  typography,
} from '@src/theme';

type QuantityStepperProps = {
  quantity: number;
  onChange: (quantity: number) => void;
  minimum?: number;
  maximum?: number;
  disabled?: boolean;
};

export function QuantityStepper({
  quantity,
  onChange,
  minimum = 1,
  maximum = 20,
  disabled = false,
}: QuantityStepperProps) {
  const { t, i18n } = useTranslation();

  const language =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  return (
    <View
      style={[
        styles.container,
        disabled
          ? styles.containerDisabled
          : undefined,
      ]}
    >
      <QuantityControl
        icon="remove"
        label={t('quantity.decrease')}
        disabled={
          disabled || quantity <= minimum
        }
        onPress={() => {
          onChange(
            Math.max(
              minimum,
              quantity - 1,
            ),
          );
        }}
      />

      <Text
        accessibilityLabel={t(
          'quantity.value',
          { count: quantity },
        )}
        style={styles.quantity}
      >
        {new Intl.NumberFormat(
          language,
        ).format(quantity)}
      </Text>

      <QuantityControl
        icon="add"
        label={t('quantity.increase')}
        disabled={
          disabled || quantity >= maximum
        }
        onPress={() => {
          onChange(
            Math.min(
              maximum,
              quantity + 1,
            ),
          );
        }}
      />
    </View>
  );
}

type QuantityControlProps = {
  icon: 'add' | 'remove';
  label: string;
  disabled: boolean;
  onPress: () => void;
};

function QuantityControl({
  icon,
  label,
  disabled,
  onPress,
}: QuantityControlProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.control,
        disabled
          ? styles.controlDisabled
          : undefined,
        pressed
          ? styles.controlPressed
          : undefined,
      ]}
    >
      <Ionicons
        accessible={false}
        name={icon}
        size={20}
        color={colors.labnaInk}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
    padding: spacing.extraSmall,
    borderRadius: 999,
    backgroundColor: colors.labnaCream,
  },

  containerDisabled: {
    opacity: 0.48,
  },

  control: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: colors.white,
  },

  controlDisabled: {
    opacity: 0.42,
  },

  controlPressed: {
    backgroundColor: colors.labnaMint,
  },

  quantity: {
    ...typography.headline,
    minWidth: 32,
    color: colors.labnaInk,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
