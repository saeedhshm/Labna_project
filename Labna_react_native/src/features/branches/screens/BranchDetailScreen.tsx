import React, {
  useLayoutEffect,
} from 'react';

import {
  Linking,
  Platform,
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

import MapView, {
  Marker,
} from 'react-native-maps';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import {
  useTranslation,
} from 'react-i18next';

import type {
  Branch,
  OpeningInterval,
} from '@src/api/contracts/catalog';

import {
  PrimaryButton,
  SecondaryButton,
} from '@src/components/buttons';

import {
  ErrorState,
  LoadingState,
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

type BranchDetailScreenProps =
  NativeStackScreenProps<
    MoreStackParamList,
    'BranchDetail'
  >;

export function BranchDetailScreen({
  navigation,
  route,
}: BranchDetailScreenProps) {
  const { t, i18n } = useTranslation();
  const catalog = useCatalog();

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const branch =
    catalog.snapshot?.branches.find(
      item => item.id === route.params.branchId,
    ) ?? null;

  const branchName = branch
    ? localizedText(branch.name, language)
    : t('branches.title');

  useLayoutEffect(() => {
    navigation.setOptions({
      title: branchName,
    });
  }, [branchName, navigation]);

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

  if (!branch) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <ErrorState
          title={t('data.error.title')}
          message={t('data.error.general')}
          retryTitle={t('data.retry')}
          onRetry={catalog.reload}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={screenStyle}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <LocationCard
          branch={branch}
          language={language}
        />

        <OpeningHoursCard
          openingHours={branch.openingHours}
          language={language}
        />

        <ContactCard branch={branch} />
      </ScrollView>
    </SafeAreaView>
  );
}

function LocationCard({
  branch,
  language,
}: {
  branch: Branch;
  language: AppLanguage;
}) {
  const { t } = useTranslation();
  const name = localizedText(branch.name, language);
  const address = localizedText(
    branch.address,
    language,
  );
  const { latitude, longitude } = branch.coordinate;

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>
        {t('branches.location')}
      </Text>

      <MapView
        accessibilityLabel={`${name}, ${address}`}
        testID="branch.map"
        initialRegion={{
          latitude,
          longitude,
          latitudeDelta: 0.035,
          longitudeDelta: 0.035,
        }}
        mapType="standard"
        rotateEnabled={false}
        pitchEnabled={false}
        style={styles.map}
      >
        <Marker
          coordinate={{ latitude, longitude }}
          title={name}
          description={address}
          pinColor={colors.labnaGreen}
        />
      </MapView>

      <View style={styles.iconTextRow}>
        <Ionicons
          accessible={false}
          name="location-outline"
          size={20}
          color={colors.labnaMuted}
        />

        <Text style={styles.mutedText}>{address}</Text>
      </View>

      <PrimaryButton
        title={t('branches.directions')}
        testID="branch.directions"
        onPress={() => {
          openDirections(branch, language).catch(
            () => undefined,
          );
        }}
      />
    </View>
  );
}

function OpeningHoursCard({
  openingHours,
  language,
}: {
  openingHours: OpeningInterval[];
  language: AppLanguage;
}) {
  const { t } = useTranslation();
  const sortedHours = [...openingHours].sort(
    (first, second) =>
      first.weekday - second.weekday,
  );

  return (
    <View style={styles.card}>
      <View style={styles.sectionHeadingRow}>
        <Ionicons
          accessible={false}
          name="time-outline"
          size={23}
          color={colors.labnaGreen}
        />

        <Text style={styles.sectionTitle}>
          {t('branches.hours')}
        </Text>
      </View>

      {sortedHours.map((hours, index) => (
        <React.Fragment key={hours.weekday}>
          <View style={styles.hoursRow}>
            <Text style={styles.bodyText}>
              {t(weekdayTranslationKey(hours.weekday))}
            </Text>

            <Text style={styles.timeText}>
              {formatTime(hours.opensAt, language)} –{' '}
              {formatTime(hours.closesAt, language)}
            </Text>
          </View>

          {index < sortedHours.length - 1 ? (
            <View style={styles.divider} />
          ) : null}
        </React.Fragment>
      ))}
    </View>
  );
}

function ContactCard({ branch }: { branch: Branch }) {
  const { t } = useTranslation();
  const phoneNumber = branch.phoneNumber?.trim();

  return (
    <View style={styles.card}>
      <View style={styles.sectionHeadingRow}>
        <Ionicons
          accessible={false}
          name="call-outline"
          size={23}
          color={colors.labnaGreen}
        />

        <Text style={styles.sectionTitle}>
          {t('branches.contact')}
        </Text>
      </View>

      {phoneNumber ? (
        <SecondaryButton
          title={phoneNumber}
          accessibilityLabel={`${t(
            'branches.contact',
          )}: ${phoneNumber}`}
          testID="branch.call"
          onPress={() => {
            const callableNumber = phoneNumber.replace(
              /[^+\d]/g,
              '',
            );
            Linking.openURL(
              `tel:${callableNumber}`,
            ).catch(() => undefined);
          }}
        />
      ) : (
        <Text style={styles.mutedText}>
          {t('branches.phoneUnavailable')}
        </Text>
      )}
    </View>
  );
}

async function openDirections(
  branch: Branch,
  language: AppLanguage,
) {
  const { latitude, longitude } = branch.coordinate;
  const name = encodeURIComponent(
    localizedText(branch.name, language),
  );
  const destination = `${latitude},${longitude}`;
  const nativeURL = Platform.select({
    ios:
      `http://maps.apple.com/?daddr=${destination}&dirflg=d`,
    android:
      `google.navigation:q=${destination}&mode=d`,
    default:
      `https://www.google.com/maps/dir/?api=1&destination=${destination}`,
  });

  if (
    nativeURL &&
    await Linking.canOpenURL(nativeURL)
  ) {
    await Linking.openURL(nativeURL);
    return;
  }

  await Linking.openURL(
    `https://www.google.com/maps/search/?api=1&query=${destination}%20${name}`,
  );
}

function weekdayTranslationKey(
  weekday: number,
): string {
  switch (weekday) {
    case 1:
      return 'weekday.monday';
    case 2:
      return 'weekday.tuesday';
    case 3:
      return 'weekday.wednesday';
    case 4:
      return 'weekday.thursday';
    case 5:
      return 'weekday.friday';
    case 6:
      return 'weekday.saturday';
    default:
      return 'weekday.sunday';
  }
}

function formatTime(
  value: string,
  language: AppLanguage,
): string {
  const pieces = value.split(':').map(Number);

  if (
    pieces.length !== 2 ||
    pieces.some(piece => !Number.isFinite(piece))
  ) {
    return value;
  }

  const date = new Date(2000, 0, 1, pieces[0], pieces[1]);

  try {
    return new Intl.DateTimeFormat(language, {
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  } catch {
    return value;
  }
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
    padding: spacing.large,
    paddingBottom: spacing.extraLarge,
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
    flexShrink: 1,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  sectionHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
  },
  map: {
    height: 250,
    overflow: 'hidden',
    borderRadius: radii.medium,
  },
  iconTextRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.small,
  },
  bodyText: {
    ...typography.body,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  mutedText: {
    ...typography.body,
    flex: 1,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  hoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },
  timeText: {
    ...typography.body,
    color: colors.labnaMuted,
    fontVariant: ['tabular-nums'],
    textAlign: 'auto',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.labnaBorder,
  },
});
