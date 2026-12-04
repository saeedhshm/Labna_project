import React, {
  useEffect,
  useLayoutEffect,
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
  CustomerAddress,
} from '@src/api/contracts/auth';

import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@src/components/states/ScreenStates';

import {
  ApiError,
} from '@src/core/api/ApiError';

import {
  useAddresses,
} from '@src/features/addresses';

import {
  useAuth,
} from '@src/features/auth/AuthContext';

import type {
  AppLanguage,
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

type AddressesScreenProps =
  NativeStackScreenProps<
    MoreStackParamList,
    'Addresses'
  >;

export function AddressesScreen({
  navigation,
}: AddressesScreenProps) {
  const { t, i18n } = useTranslation();
  const auth = useAuth();
  const store = useAddresses();

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const isArabic = language === 'ar';

  useLayoutEffect(() => {
    navigation.setOptions({
      // React Navigation requires a component render callback here.
      // eslint-disable-next-line react/no-unstable-nested-components
      headerRight: () => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('addresses.add')}
          testID="addresses.add"
          onPress={() => {
            store.clearError();
            navigation.navigate('AddressForm', {
              mode: 'add',
            });
          }}
          style={styles.headerButton}
        >
          <Ionicons
            accessible={false}
            name="add"
            size={25}
            color={colors.labnaGreen}
          />
        </Pressable>
      ),
    });
  }, [navigation, store, t]);

  useEffect(() => {
    store.loadIfNeeded().catch(
      () => undefined,
    );
  }, [store]);

  useEffect(() => {
    if (auth.status === 'unauthenticated') {
      navigation.goBack();
    }
  }, [auth.status, navigation]);

  useEffect(() => {
    if (!store.noticeKey) {
      return;
    }

    const timer = setTimeout(() => {
      store.clearNotice();
    }, 4000);

    return () => {
      clearTimeout(timer);
    };
  }, [store]);

  function openEdit(address: CustomerAddress) {
    store.clearError();
    navigation.navigate('AddressForm', {
      mode: 'edit',
      addressId: address.id,
    });
  }

  function confirmDelete(address: CustomerAddress) {
    store.clearError();

    Alert.alert(
      t('addresses.deleteConfirmation.title'),
      t('addresses.deleteConfirmation.message'),
      [
        {
          text: t('addresses.cancel'),
          style: 'cancel',
        },
        {
          text: t(
            'addresses.deleteConfirmation.action',
          ),
          style: 'destructive',
          onPress: () => {
            store.remove(address.id).catch(
              () => undefined,
            );
          },
        },
      ],
    );
  }

  const screenStyle = [
    styles.screen,
    isArabic
      ? styles.screenRTL
      : styles.screenLTR,
  ];

  if (
    !store.addresses.length &&
    (store.phase === 'idle' ||
      store.phase === 'loading')
  ) {
    return (
      <LoadingState
        title={t('addresses.loading')}
      />
    );
  }

  if (
    !store.addresses.length &&
    store.phase === 'failed'
  ) {
    return (
      <View
        testID="addresses.error"
        style={styles.stateContainer}
      >
        <ErrorState
          title={t('data.error.title')}
          message={t(
            addressErrorTranslationKey(
              store.lastError,
            ),
          )}
          retryTitle={t('data.retry')}
          onRetry={() => {
            store.load().catch(
              () => undefined,
            );
          }}
        />
      </View>
    );
  }

  if (!store.addresses.length) {
    return (
      <View
        testID="addresses.empty"
        style={styles.stateContainer}
      >
        <EmptyState
          title={t('addresses.empty.title')}
          message={t('addresses.empty.message')}
          icon="location-outline"
          actionTitle={t('addresses.add')}
          onAction={() => {
            store.clearError();
            navigation.navigate('AddressForm', {
              mode: 'add',
            });
          }}
        />
      </View>
    );
  }

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={screenStyle}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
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
        contentContainerStyle={styles.content}
      >
        {store.noticeKey ? (
          <View
            testID="addresses.notice"
            style={styles.notice}
          >
            <Ionicons
              accessible={false}
              name="checkmark-circle"
              size={21}
              color={colors.labnaGreen}
            />

            <Text style={styles.noticeText}>
              {t(store.noticeKey)}
            </Text>
          </View>
        ) : null}

        {store.lastError ? (
          <View
            testID="addresses.error"
            style={styles.errorNotice}
          >
            <Ionicons
              accessible={false}
              name="alert-circle-outline"
              size={21}
              color={colors.error}
            />

            <Text style={styles.errorText}>
              {t(
                addressErrorTranslationKey(
                  store.lastError,
                ),
              )}
            </Text>
          </View>
        ) : null}

        <View style={styles.listCard}>
          {store.addresses.map(
            (address, index) => (
              <React.Fragment key={address.id}>
                <AddressRow
                  address={address}
                  fallbackRecipient={
                    auth.customer?.name ?? ''
                  }
                  fallbackPhone={
                    auth.customer?.phoneNumber ?? ''
                  }
                  busy={
                    store.mutation ===
                      `delete:${address.id}` ||
                    store.mutation ===
                      `default:${address.id}`
                  }
                  onEdit={() => {
                    openEdit(address);
                  }}
                  onSetDefault={() => {
                    store.clearError();
                    store
                      .setDefault(address.id)
                      .catch(() => undefined);
                  }}
                  onDelete={() => {
                    confirmDelete(address);
                  }}
                />

                {index <
                store.addresses.length - 1 ? (
                  <View style={styles.divider} />
                ) : null}
              </React.Fragment>
            ),
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function AddressRow({
  address,
  fallbackRecipient,
  fallbackPhone,
  busy,
  onEdit,
  onSetDefault,
  onDelete,
}: {
  address: CustomerAddress;
  fallbackRecipient: string;
  fallbackPhone: string;
  busy: boolean;
  onEdit: () => void;
  onSetDefault: () => void;
  onDelete: () => void;
}) {
  const { t } = useTranslation();

  const recipient = [
    address.recipientName?.trim() ||
      fallbackRecipient,
    address.phoneNumber?.trim() ||
      fallbackPhone,
  ]
    .filter(Boolean)
    .join(' · ');

  const location = [
    address.city,
    address.area,
    address.street,
    address.building,
  ]
    .filter(Boolean)
    .join(', ');

  const details = [
    address.floor,
    address.apartment,
    address.notes,
  ]
    .filter(value => value?.trim())
    .join(' · ');

  return (
    <View
      testID={`addresses.row.${address.id}`}
      style={styles.addressRow}
    >
      <View style={styles.addressTitleRow}>
        <Text style={styles.addressTitle}>
          {address.label}
        </Text>

        {address.isDefault ? (
          <View
            testID="addresses.defaultBadge"
            style={styles.defaultBadge}
          >
            <Ionicons
              accessible={false}
              name="checkmark-circle"
              size={14}
              color={colors.labnaGreen}
            />

            <Text style={styles.defaultText}>
              {t('addresses.default')}
            </Text>
          </View>
        ) : null}
      </View>

      {recipient ? (
        <Text style={styles.mutedText}>
          {recipient}
        </Text>
      ) : null}

      {location ? (
        <Text style={styles.locationText}>
          {location}
        </Text>
      ) : null}

      {details ? (
        <Text style={styles.detailText}>
          {details}
        </Text>
      ) : null}

      {busy ? (
        <ActivityIndicator
          accessibilityLabel={t('data.loading')}
          testID="addresses.row.busy"
          size="small"
          color={colors.labnaGreen}
          style={styles.busyIndicator}
        />
      ) : (
        <View style={styles.actions}>
          <RowAction
            title={t('addresses.edit')}
            testID="addresses.row.edit"
            onPress={onEdit}
          />

          <RowAction
            title={t('addresses.setDefault')}
            testID="addresses.row.setDefault"
            disabled={address.isDefault}
            onPress={onSetDefault}
          />

          <RowAction
            title={t('addresses.delete')}
            testID="addresses.row.delete"
            destructive
            onPress={onDelete}
          />
        </View>
      )}
    </View>
  );
}

function RowAction({
  title,
  testID,
  disabled = false,
  destructive = false,
  onPress,
}: {
  title: string;
  testID: string;
  disabled?: boolean;
  destructive?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.rowAction,
        disabled
          ? styles.rowActionDisabled
          : undefined,
        pressed
          ? styles.rowActionPressed
          : undefined,
      ]}
    >
      <Text
        style={[
          styles.rowActionText,
          destructive
            ? styles.destructiveText
            : undefined,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function addressErrorTranslationKey(
  error: ApiError | null,
): string {
  if (!error) {
    return 'auth.error.server';
  }

  if (
    error.status === 0 ||
    error.code === 'NETWORK_ERROR'
  ) {
    return 'auth.error.network';
  }

  if (error.status === 401) {
    return 'auth.error.expiredSession';
  }

  if (error.code === 'VALIDATION_ERROR') {
    return 'auth.error.validation';
  }

  return 'auth.error.server';
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream45,
  },
  screenLTR: { direction: 'ltr' },
  screenRTL: { direction: 'rtl' },
  stateContainer: { flex: 1 },
  headerButton: {
    width: sizes.minimumTouchTarget,
    height: sizes.minimumTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    gap: spacing.medium,
    padding: spacing.medium,
    paddingBottom: spacing.extraLarge,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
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
  addressRow: {
    gap: spacing.small,
    padding: spacing.medium,
  },
  addressTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.small,
  },
  addressTitle: {
    ...typography.headline,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.extraSmall,
    paddingHorizontal: spacing.small,
    paddingVertical: spacing.extraSmall,
    borderRadius: 999,
    backgroundColor: colors.labnaMint,
  },
  defaultText: {
    ...typography.caption,
    color: colors.labnaGreen,
  },
  mutedText: {
    ...typography.body,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  locationText: {
    ...typography.body,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  detailText: {
    ...typography.caption,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  busyIndicator: {
    alignSelf: 'flex-start',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.small,
  },
  rowAction: {
    minHeight: 32,
    justifyContent: 'center',
    paddingHorizontal: spacing.small,
    borderRadius: 8,
  },
  rowActionPressed: {
    backgroundColor: colors.cream55,
  },
  rowActionDisabled: { opacity: 0.42 },
  rowActionText: {
    ...typography.caption,
    color: colors.labnaGreen,
  },
  destructiveText: { color: colors.error },
});
