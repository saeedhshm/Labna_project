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
  colors,
  radii,
  spacing,
  typography,
} from '@src/theme';

export function ContactScreen() {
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
        <View style={styles.heroIcon}>
          <Ionicons
            accessible={false}
            name="chatbubbles"
            size={52}
            color={colors.labnaGreen}
          />
        </View>

        <View style={styles.copy}>
          <Text style={styles.heading}>
            {t('contact.heading')}
          </Text>

          <Text style={styles.message}>
            {t('contact.message')}
          </Text>
        </View>

        <View
          accessible
          accessibilityLabel={t(
            'contact.demoMessage',
          )}
          testID="contact.demoNotice"
          style={styles.notice}
        >
          <Ionicons
            accessible={false}
            name="information-circle"
            size={22}
            color={colors.labnaGreen}
          />

          <Text
            accessible={false}
            style={styles.noticeText}
          >
            {t('contact.demoMessage')}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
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
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing.large,
    padding: spacing.large,
    paddingBottom: spacing.extraLarge,
  },
  heroIcon: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 48,
    backgroundColor: colors.labnaMint,
  },
  copy: {
    alignItems: 'center',
    gap: spacing.small,
  },
  heading: {
    ...typography.title,
    color: colors.labnaInk,
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    color: colors.labnaMuted,
    textAlign: 'center',
  },
  notice: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.small,
    padding: spacing.medium,
    borderRadius: radii.medium,
    backgroundColor: colors.labnaMint,
  },
  noticeText: {
    ...typography.body,
    flex: 1,
    color: colors.labnaGreen,
    textAlign: 'auto',
  },
});
