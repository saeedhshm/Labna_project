import React from 'react';

import {
  Pressable,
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

import {
  LabnaLogo,
} from '@src/components/brand';

import {
  useAuth,
} from '@src/features/auth/AuthContext';

import {
  useFavorites,
} from '@src/features/favorites/FavoritesContext';

import {
  setLanguage,
  type AppLanguage,
} from '@src/i18n';

import type {
  MoreStackParamList,
} from '@src/navigation/navigationTypes';

import {
  colors,
  radii,
  sizes,
  spacing,
  typography,
} from '@src/theme';

// Mirrors MARKETING_VERSION and CURRENT_PROJECT_VERSION in
// both native project configurations.
const APP_VERSION = '1.0 (1)';

type MoreScreenProps =
  NativeStackScreenProps<
    MoreStackParamList,
    'More'
  >;

type IoniconName = React.ComponentProps<
  typeof Ionicons
>['name'];

export function MoreScreen({
  navigation,
}: MoreScreenProps) {
  const { t, i18n } = useTranslation();
  const auth = useAuth();
  const favorites = useFavorites();

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const isArabic = language === 'ar';
  const accountTitle =
    auth.status === 'authenticated'
      ? t('account.title')
      : t('auth.login.title');

  const favoriteCount =
    new Intl.NumberFormat(language).format(
      favorites.favoriteProductIDs.length,
    );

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

          <Text style={styles.introText}>
            {t('more.intro')}
          </Text>
        </View>

        <MoreSection title={t('more.language')}>
          <View
            accessibilityRole="radiogroup"
            style={styles.languageControl}
          >
            <LanguageOption
              title={t('language.arabic')}
              language="ar"
              selected={language === 'ar'}
            />

            <LanguageOption
              title={t('language.english')}
              language="en"
              selected={language === 'en'}
            />
          </View>
        </MoreSection>

        <MoreSection title={t('more.explore')}>
          <MoreRow
            title={accountTitle}
            icon={
              auth.status === 'authenticated'
                ? 'person-circle'
                : 'person-circle-outline'
            }
            testID="more.account"
            isArabic={isArabic}
            onPress={() => {
              navigation.navigate('Account');
            }}
          />

          <MoreDivider />

          <MoreRow
            title={t('favorites.title')}
            icon="heart-outline"
            badge={favoriteCount}
            badgeTestID="more.favorites.count"
            testID="more.favorites"
            isArabic={isArabic}
            onPress={() => {
              navigation.navigate('Favorites');
            }}
          />

          <MoreDivider />

          <MoreRow
            title={t('recentlyViewed.title')}
            icon="time-outline"
            testID="more.recentlyViewed"
            isArabic={isArabic}
            onPress={() => {
              navigation.navigate(
                'RecentlyViewed',
              );
            }}
          />

          <MoreDivider />

          <MoreRow
            title={t('more.aboutLabna')}
            icon="water-outline"
            testID="more.about"
            isArabic={isArabic}
            onPress={() => {
              navigation.navigate('About');
            }}
          />

          <MoreDivider />

          <MoreRow
            title={t('more.branches')}
            icon="location-outline"
            testID="more.branches"
            isArabic={isArabic}
            onPress={() => {
              navigation.navigate('Branches');
            }}
          />

          <MoreDivider />

          <MoreRow
            title={t('more.contact')}
            icon="chatbubbles-outline"
            testID="more.contact"
            isArabic={isArabic}
            onPress={() => {
              navigation.navigate('Contact');
            }}
          />
        </MoreSection>

        <MoreSection
          title={t('more.demo.section')}
        >
          <View
            accessible
            accessibilityLabel={t(
              'more.demo.message',
            )}
            testID="more.demoNotice"
            style={styles.demoNotice}
          >
            <Ionicons
              accessible={false}
              name="flask-outline"
              size={22}
              color={colors.labnaGreen}
            />

            <Text
              accessible={false}
              style={styles.demoText}
            >
              {t('more.demo.message')}
            </Text>
          </View>
        </MoreSection>

        <View style={styles.versionRow}>
          <Text style={styles.versionText}>
            {t('more.version')}
          </Text>

          <Text style={styles.versionText}>
            {APP_VERSION}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MoreSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionHeading}>
        {title}
      </Text>

      <View style={styles.sectionCard}>
        {children}
      </View>
    </View>
  );
}

function LanguageOption({
  title,
  language,
  selected,
}: {
  title: string;
  language: AppLanguage;
  selected: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={title}
      accessibilityState={{ selected }}
      testID={`more.language.${language}`}
      onPress={() => {
        if (!selected) {
          setLanguage(language).catch(
            () => undefined,
          );
        }
      }}
      style={({ pressed }) => [
        styles.languageOption,
        selected
          ? styles.languageOptionSelected
          : undefined,
        pressed
          ? styles.languageOptionPressed
          : undefined,
      ]}
    >
      <Text
        style={[
          styles.languageText,
          selected
            ? styles.languageTextSelected
            : undefined,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

function MoreRow({
  title,
  icon,
  badge,
  badgeTestID,
  testID,
  isArabic,
  onPress,
}: {
  title: string;
  icon: IoniconName;
  badge?: string;
  badgeTestID?: string;
  testID: string;
  isArabic: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        pressed ? styles.rowPressed : undefined,
      ]}
    >
      <Ionicons
        accessible={false}
        name={icon}
        size={24}
        color={colors.labnaGreen}
        style={styles.rowIcon}
      />

      <Text style={styles.rowTitle}>
        {title}
      </Text>

      {badge !== undefined ? (
        <Text
          testID={badgeTestID}
          style={styles.badge}
        >
          {badge}
        </Text>
      ) : null}

      <Ionicons
        accessible={false}
        name={
          isArabic
            ? 'chevron-back'
            : 'chevron-forward'
        }
        size={18}
        color={colors.labnaMuted}
      />
    </Pressable>
  );
}

function MoreDivider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream45,
  },
  screenLTR: { direction: 'ltr' },
  screenRTL: { direction: 'rtl' },
  content: {
    gap: spacing.large,
    padding: spacing.medium,
    paddingBottom: spacing.extraLarge,
  },
  introCard: {
    gap: spacing.medium,
    paddingVertical: spacing.small,
  },
  introText: {
    ...typography.body,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  sectionContainer: {
    gap: spacing.small,
  },
  sectionHeading: {
    ...typography.caption,
    paddingHorizontal: spacing.medium,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  sectionCard: {
    overflow: 'hidden',
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },
  languageControl: {
    flexDirection: 'row',
    gap: spacing.extraSmall,
    padding: spacing.extraSmall,
    backgroundColor: colors.cream55,
  },
  languageOption: {
    minHeight: sizes.minimumTouchTarget,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.small,
    borderRadius: 12,
  },
  languageOptionSelected: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
  },
  languageOptionPressed: {
    opacity: 0.72,
  },
  languageText: {
    ...typography.headline,
    color: colors.labnaMuted,
    textAlign: 'center',
  },
  languageTextSelected: {
    color: colors.labnaGreen,
  },
  row: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.small,
  },
  rowPressed: {
    backgroundColor: colors.cream55,
  },
  rowIcon: {
    width: 28,
    textAlign: 'center',
  },
  rowTitle: {
    ...typography.body,
    flex: 1,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  badge: {
    ...typography.caption,
    overflow: 'hidden',
    paddingHorizontal: spacing.small,
    paddingVertical: spacing.extraSmall,
    borderRadius: 999,
    color: colors.labnaMuted,
    backgroundColor: colors.labnaCream,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginStart: 52,
    backgroundColor: colors.labnaBorder,
  },
  demoNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.small,
    padding: spacing.medium,
  },
  demoText: {
    ...typography.body,
    flex: 1,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  versionRow: {
    minHeight: sizes.minimumTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
    paddingHorizontal: spacing.medium,
  },
  versionText: {
    ...typography.body,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
});
