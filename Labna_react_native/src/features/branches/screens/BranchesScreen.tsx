import React from 'react';

import {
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
  Branch,
} from '@src/api/contracts/catalog';

import {
  EmptyState,
  ErrorState,
  LoadingState,
  OfflineNotice,
} from '@src/components/states/ScreenStates';

import {
  useCatalog,
} from '@src/features/catalog/CatalogContext';

import {
  localizedText,
} from '@src/features/catalog/catalogFormatting';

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

type BranchesScreenProps =
  NativeStackScreenProps<
    MoreStackParamList,
    'Branches'
  >;

export function BranchesScreen({
  navigation,
}: BranchesScreenProps) {
  const { t, i18n } = useTranslation();
  const catalog = useCatalog();

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const screenStyle = [
    styles.screen,
    language === 'ar'
      ? styles.screenRTL
      : styles.screenLTR,
  ];

  if (catalog.isInitialLoading && !catalog.snapshot) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <LoadingState title={t('data.loading')} />
      </SafeAreaView>
    );
  }

  if (catalog.error && !catalog.snapshot) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <ErrorState
          title={t('data.error.title')}
          message={catalog.error}
          retryTitle={t('data.retry')}
          onRetry={catalog.reload}
        />
      </SafeAreaView>
    );
  }

  if (!catalog.snapshot) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <LoadingState title={t('data.loading')} />
      </SafeAreaView>
    );
  }

  const branches = catalog.snapshot.branches;

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={screenStyle}
    >
      {catalog.refreshError &&
      catalog.refreshErrorIsOffline ? (
        <OfflineNotice
          message={t('catalog.offlineSavedData')}
        />
      ) : null}

      <ScrollView
        alwaysBounceVertical
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={catalog.isRefreshing}
            tintColor={colors.labnaGreen}
            colors={[colors.labnaGreen]}
            onRefresh={catalog.reload}
          />
        }
        contentContainerStyle={styles.content}
      >
        {branches.length ? (
          <View style={styles.listCard}>
            {branches.map((branch, index) => (
              <React.Fragment key={branch.id}>
                <BranchRow
                  branch={branch}
                  language={language}
                  isArabic={language === 'ar'}
                  onPress={() => {
                    navigation.navigate(
                      'BranchDetail',
                      { branchId: branch.id },
                    );
                  }}
                />

                {index < branches.length - 1 ? (
                  <View style={styles.divider} />
                ) : null}
              </React.Fragment>
            ))}
          </View>
        ) : (
          <View
            testID="branches.empty"
            style={styles.emptyState}
          >
            <EmptyState
              title={t('branches.empty.title')}
              message={t('branches.empty.message')}
              icon="location-outline"
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function BranchRow({
  branch,
  language,
  isArabic,
  onPress,
}: {
  branch: Branch;
  language: AppLanguage;
  isArabic: boolean;
  onPress: () => void;
}) {
  const name = localizedText(branch.name, language);
  const address = localizedText(
    branch.address,
    language,
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${address}`}
      testID={`branch.${branch.id}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.branchRow,
        pressed ? styles.branchRowPressed : undefined,
      ]}
    >
      <View style={styles.branchIcon}>
        <Ionicons
          accessible={false}
          name="business"
          size={23}
          color={colors.labnaGreen}
        />
      </View>

      <View style={styles.branchCopy}>
        <Text style={styles.branchName}>{name}</Text>
        <Text
          numberOfLines={2}
          style={styles.branchAddress}
        >
          {address}
        </Text>
      </View>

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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream45,
  },
  screenLTR: { direction: 'ltr' },
  screenRTL: { direction: 'rtl' },
  content: {
    flexGrow: 1,
    padding: spacing.medium,
    paddingBottom: spacing.extraLarge,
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
  branchRow: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.medium,
    padding: spacing.medium,
  },
  branchRowPressed: {
    backgroundColor: colors.cream55,
  },
  branchIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.labnaMint,
  },
  branchCopy: {
    flex: 1,
    gap: spacing.extraSmall,
  },
  branchName: {
    ...typography.headline,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  branchAddress: {
    ...typography.caption,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  emptyState: {
    flex: 1,
    minHeight: 420,
  },
});
