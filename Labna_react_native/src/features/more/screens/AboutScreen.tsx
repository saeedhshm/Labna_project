import React from 'react';

import {
  ScrollView,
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

import {
  LabnaLogo,
} from '@src/components/brand';

import {
  colors,
  radii,
  spacing,
  typography,
} from '@src/theme';

type IoniconName = React.ComponentProps<
  typeof Ionicons
>['name'];

export function AboutScreen() {
  const { t, i18n } = useTranslation();
  const isArabic =
    i18n.resolvedLanguage?.startsWith('ar');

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
        <View style={styles.introCard}>
          <LabnaLogo />

          <Text style={styles.lead}>
            {t('about.lead')}
          </Text>

          <Text style={styles.body}>
            {t('about.body')}
          </Text>
        </View>

        <InfoCard
          icon="cube-outline"
          title={t('about.catalog.title')}
          message={t('about.catalog.message')}
        />

        <InfoCard
          icon="language-outline"
          title={t('about.bilingual.title')}
          message={t('about.bilingual.message')}
        />

        <InfoCard
          icon="flask-outline"
          title={t('about.demo.title')}
          message={t('about.demo.message')}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoCard({
  icon,
  title,
  message,
}: {
  icon: IoniconName;
  title: string;
  message: string;
}) {
  return (
    <View style={styles.infoCard}>
      <View style={styles.iconContainer}>
        <Ionicons
          accessible={false}
          name={icon}
          size={24}
          color={colors.labnaGreen}
        />
      </View>

      <View style={styles.infoCopy}>
        <Text style={styles.infoTitle}>
          {title}
        </Text>

        <Text style={styles.body}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream45,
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
    paddingBottom: spacing.extraLarge,
  },
  introCard: {
    alignItems: 'flex-start',
    gap: spacing.medium,
    padding: spacing.large,
    borderRadius: radii.large,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },
  lead: {
    ...typography.title,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  body: {
    ...typography.body,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.medium,
    padding: spacing.medium,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },
  iconContainer: {
    width: 46,
    height: 46,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.labnaMint,
  },
  infoCopy: {
    flex: 1,
    gap: spacing.extraSmall,
  },
  infoTitle: {
    ...typography.headline,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
});
