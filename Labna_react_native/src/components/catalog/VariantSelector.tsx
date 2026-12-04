import React from 'react';

import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import {
  useTranslation,
} from 'react-i18next';

import type {
  ProductVariant,
} from '@src/api/contracts/catalog';

import {
  formatPrice,
  localizedText,
} from '@src/features/catalog/catalogFormatting';

import type {
  AppLanguage,
} from '@src/i18n';

import {
  colors,
  radii,
  spacing,
  typography,
} from '@src/theme';

type VariantSelectorProps = {
  variants: ProductVariant[];
  selectedVariantId: string | null;
  onSelect: (variantId: string) => void;
};

export function VariantSelector({
  variants,
  selectedVariantId,
  onSelect,
}: VariantSelectorProps) {
  const { t, i18n } = useTranslation();
  const { width } = useWindowDimensions();

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const availableWidth =
    width - spacing.large * 2;

  const useHorizontalLayout =
    variants.length <= 1 ||
    availableWidth >=
      variants.length * 120 +
        (variants.length - 1) *
          spacing.small;

  return (
    <View
      accessibilityRole="radiogroup"
      style={styles.container}
    >
      <Text style={styles.title}>
        {t('variant.title')}
      </Text>

      <View
        style={[
          styles.options,
          useHorizontalLayout
            ? styles.optionsHorizontal
            : styles.optionsVertical,
        ]}
      >
        {variants.map(variant => {
          const selected =
            selectedVariantId === variant.id;

          return (
            <Pressable
              key={variant.id}
              accessibilityRole="radio"
              accessibilityLabel={localizedText(
                variant.label,
                language,
              )}
              accessibilityValue={{
                text: selected
                  ? t('variant.selected')
                  : '',
              }}
              accessibilityState={{
                selected,
                disabled:
                  !variant.isAvailable,
              }}
              testID={`variant.${variant.id}`}
              disabled={!variant.isAvailable}
              onPress={() => {
                onSelect(variant.id);
              }}
              style={({ pressed }) => [
                styles.option,
                useHorizontalLayout
                  ? styles.optionHorizontal
                  : styles.optionVertical,
                selected
                  ? styles.optionSelected
                  : styles.optionResting,
                !variant.isAvailable
                  ? styles.optionUnavailable
                  : undefined,
                pressed
                  ? styles.optionPressed
                  : undefined,
              ]}
            >
              <Text
                style={[
                  styles.optionLabel,
                  selected
                    ? styles.selectedText
                    : styles.restingText,
                ]}
              >
                {localizedText(
                  variant.label,
                  language,
                )}
              </Text>

              <Text
                style={[
                  styles.optionPrice,
                  selected
                    ? styles.selectedText
                    : styles.restingPrice,
                ]}
              >
                {formatPrice(
                  variant.priceMinor,
                  variant.currencyCode,
                  language,
                )}
              </Text>

              {!variant.isAvailable ? (
                <Text
                  style={styles.unavailableText}
                >
                  {t('product.unavailable')}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: spacing.small,
  },

  title: {
    ...typography.headline,
    color: colors.labnaInk,
    textAlign: 'auto',
  },

  options: {
    width: '100%',
    gap: spacing.small,
  },

  optionsHorizontal: {
    flexDirection: 'row',
  },

  optionsVertical: {
    flexDirection: 'column',
  },

  option: {
    minHeight: 72,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.extraSmall,
    paddingHorizontal: spacing.small,
    borderRadius: radii.medium,
    borderWidth: 1,
  },

  optionHorizontal: {
    flex: 1,
    minWidth: 0,
  },

  optionVertical: {
    width: '100%',
  },

  optionSelected: {
    borderColor: colors.labnaGreen,
    backgroundColor: colors.labnaGreen,
  },

  optionResting: {
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },

  optionUnavailable: {
    opacity: 0.48,
  },

  optionPressed: {
    transform: [
      {
        scale: 0.98,
      },
    ],
  },

  optionLabel: {
    ...typography.headline,
    textAlign: 'center',
  },

  optionPrice: {
    ...typography.caption,
    fontWeight: '700',
    textAlign: 'center',
  },

  selectedText: {
    color: colors.white,
  },

  restingText: {
    color: colors.labnaInk,
  },

  restingPrice: {
    color: colors.labnaGreen,
  },

  unavailableText: {
    ...typography.caption,
    color: colors.labnaMuted,
    textAlign: 'center',
  },
});
