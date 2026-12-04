import React, {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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
  Customer,
} from '@src/api/contracts/auth';

import {
  PrimaryButton,
} from '@src/components/buttons';

import {
  LabnaLogo,
} from '@src/components/brand';

import {
  ErrorState,
  LoadingState,
} from '@src/components/states/ScreenStates';

import {
  ApiError,
} from '@src/core/api/ApiError';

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

type AccountScreenProps =
  NativeStackScreenProps<
    MoreStackParamList,
    'Account'
  >;

type AuthMode = 'login' | 'register';

type IoniconName = React.ComponentProps<
  typeof Ionicons
>['name'];

export function AccountScreen({
  navigation,
}: AccountScreenProps) {
  const { t, i18n } = useTranslation();
  const auth = useAuth();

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

  if (auth.status === 'loading') {
    return (
      <LoadingState
        title={t('auth.restoring')}
      />
    );
  }

  if (auth.status === 'error') {
    return (
      <ErrorState
        title={t('data.error.title')}
        message={t(
          authErrorTranslationKey(
            auth.sessionError,
          ),
        )}
        retryTitle={t('data.retry')}
        onRetry={() => {
          auth.retrySession().catch(
            () => undefined,
          );
        }}
      />
    );
  }

  if (
    auth.status === 'authenticated' &&
    auth.customer
  ) {
    return (
      <AuthenticatedAccount
        customer={auth.customer}
        navigation={navigation}
        screenStyle={screenStyle}
      />
    );
  }

  return <AuthForm screenStyle={screenStyle} />;
}

function AuthForm({
  screenStyle,
}: {
  screenStyle: object[];
}) {
  const { t } = useTranslation();
  const auth = useAuth();

  const [mode, setMode] =
    useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] =
    useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] =
    useState('');

  const isValid = useMemo(
    () =>
      isAuthFormValid({
        mode,
        name,
        phoneNumber,
        email,
        password,
      }),
    [
      email,
      mode,
      name,
      password,
      phoneNumber,
    ],
  );

  function submit() {
    if (!isValid || auth.isLoading) {
      return;
    }

    const operation =
      mode === 'login'
        ? auth.login({ email, password })
        : auth.register({
            name,
            phoneNumber,
            email,
            password,
          });

    operation.catch(() => undefined);
  }

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={screenStyle}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.formContent}
      >
        <View style={styles.formHeader}>
          <LabnaLogo />

          <Text style={styles.subtitle}>
            {t(
              mode === 'login'
                ? 'auth.login.subtitle'
                : 'auth.register.subtitle',
            )}
          </Text>
        </View>

        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t('auth.mode')}
          style={styles.modeControl}
        >
          <ModeOption
            title={t('auth.login.title')}
            selected={mode === 'login'}
            testID="auth.mode.login"
            onPress={() => {
              setMode('login');
            }}
          />

          <ModeOption
            title={t('auth.register.title')}
            selected={mode === 'register'}
            testID="auth.mode.register"
            onPress={() => {
              setMode('register');
            }}
          />
        </View>

        <View style={styles.fields}>
          {mode === 'register' ? (
            <>
              <AuthField
                label={t('auth.name')}
                value={name}
                testID="auth.name"
                textContentType="name"
                autoComplete="name"
                onChangeText={setName}
              />

              <AuthField
                label={t('auth.phone')}
                value={phoneNumber}
                testID="auth.phone"
                keyboardType="phone-pad"
                textContentType="telephoneNumber"
                autoComplete="tel"
                onChangeText={setPhoneNumber}
              />
            </>
          ) : null}

          <AuthField
            label={t('auth.email')}
            value={email}
            testID="auth.email"
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            onChangeText={setEmail}
          />

          <AuthField
            label={t('auth.password')}
            value={password}
            testID="auth.password"
            secureTextEntry
            textContentType={
              mode === 'login'
                ? 'password'
                : 'newPassword'
            }
            autoComplete={
              mode === 'login'
                ? 'current-password'
                : 'new-password'
            }
            onChangeText={setPassword}
          />
        </View>

        {auth.lastError ? (
          <AuthErrorLabel
            error={auth.lastError}
          />
        ) : null}

        <PrimaryButton
          title={t(
            mode === 'login'
              ? 'auth.login.action'
              : 'auth.register.action',
          )}
          testID={
            mode === 'login'
              ? 'auth.login.submit'
              : 'auth.register.submit'
          }
          disabled={!isValid}
          isLoading={auth.isLoading}
          onPress={submit}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function AuthenticatedAccount({
  customer,
  navigation,
  screenStyle,
}: {
  customer: Customer;
  navigation: AccountScreenProps['navigation'];
  screenStyle: object[];
}) {
  const { t, i18n } = useTranslation();
  const auth = useAuth();
  const refreshCustomer =
    auth.refreshCustomer;

  useEffect(() => {
    refreshCustomer().catch(
      () => undefined,
    );
  }, [refreshCustomer]);

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={screenStyle}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={auth.isLoading}
            tintColor={colors.labnaGreen}
            colors={[colors.labnaGreen]}
            onRefresh={() => {
              auth.refreshCustomer().catch(
                () => undefined,
              );
            }}
          />
        }
        contentContainerStyle={styles.accountContent}
      >
        <View
          testID="account.customer"
          style={styles.customerCard}
        >
          <Text style={styles.customerName}>
            {customer.name}
          </Text>

          <Text style={styles.customerEmail}>
            {customer.email}
          </Text>

          <Text style={styles.customerPhone}>
            {customer.phoneNumber}
          </Text>
        </View>

        <View style={styles.manageSection}>
          <Text style={styles.sectionHeading}>
            {t('account.manage')}
          </Text>

          <View style={styles.manageCard}>
            <AccountRow
              title={t('account.editProfile')}
              icon="id-card-outline"
              testID="account.editProfile"
              isArabic={
                i18n.resolvedLanguage?.startsWith(
                  'ar',
                ) ?? false
              }
              onPress={() => {
                navigation.navigate('EditProfile');
              }}
            />

            <AccountDivider />

            <AccountRow
              title={t('account.addresses')}
              icon="location-outline"
              testID="account.addresses"
              isArabic={
                i18n.resolvedLanguage?.startsWith(
                  'ar',
                ) ?? false
              }
              onPress={() => {
                navigation.navigate('Addresses');
              }}
            />

            <AccountDivider />

            <AccountRow
              title={t('account.changePassword')}
              icon="lock-closed-outline"
              testID="account.changePassword"
              isArabic={
                i18n.resolvedLanguage?.startsWith(
                  'ar',
                ) ?? false
              }
              onPress={() => {
                navigation.navigate(
                  'ChangePassword',
                );
              }}
            />

            <AccountDivider />

            <AccountRow
              title={t('orders.title')}
              icon="cube-outline"
              testID="account.orders"
              isArabic={
                i18n.resolvedLanguage?.startsWith(
                  'ar',
                ) ?? false
              }
              onPress={() => {
                navigation.navigate('Orders');
              }}
            />
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('auth.logout')}
          accessibilityState={{
            disabled: auth.isLoading,
            busy: auth.isLoading,
          }}
          disabled={auth.isLoading}
          testID="auth.logout"
          onPress={() => {
            auth.logout().catch(
              () => undefined,
            );
          }}
          style={({ pressed }) => [
            styles.logoutButton,
            pressed
              ? styles.logoutButtonPressed
              : undefined,
            auth.isLoading
              ? styles.logoutButtonDisabled
              : undefined,
          ]}
        >
          {auth.isLoading ? (
            <ActivityIndicator
              accessible={false}
              color={colors.error}
            />
          ) : (
            <Text style={styles.logoutText}>
              {t('auth.logout')}
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function ModeOption({
  title,
  selected,
  testID,
  onPress,
}: {
  title: string;
  selected: boolean;
  testID: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={title}
      accessibilityState={{ selected }}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.modeOption,
        selected
          ? styles.modeOptionSelected
          : undefined,
        pressed
          ? styles.modeOptionPressed
          : undefined,
      ]}
    >
      <Text
        style={[
          styles.modeText,
          selected
            ? styles.modeTextSelected
            : undefined,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

type AuthFieldProps = {
  label: string;
  value: string;
  testID: string;
  secureTextEntry?: boolean;
  keyboardType?:
    | 'default'
    | 'email-address'
    | 'phone-pad';
  textContentType?: React.ComponentProps<
    typeof TextInput
  >['textContentType'];
  autoComplete?: React.ComponentProps<
    typeof TextInput
  >['autoComplete'];
  onChangeText: (value: string) => void;
};

function AuthField({
  label,
  value,
  testID,
  secureTextEntry = false,
  keyboardType = 'default',
  textContentType,
  autoComplete,
  onChangeText,
}: AuthFieldProps) {
  return (
    <TextInput
      accessibilityLabel={label}
      placeholder={label}
      placeholderTextColor={colors.labnaMuted}
      autoCapitalize="none"
      autoCorrect={false}
      keyboardType={keyboardType}
      secureTextEntry={secureTextEntry}
      textContentType={textContentType}
      autoComplete={autoComplete}
      testID={testID}
      value={value}
      onChangeText={onChangeText}
      style={styles.field}
    />
  );
}

function AuthErrorLabel({
  error,
}: {
  error: ApiError;
}) {
  const { t } = useTranslation();

  return (
    <View
      accessible
      accessibilityLabel={t(
        authErrorTranslationKey(error),
      )}
      testID="auth.error"
      style={styles.errorRow}
    >
      <Ionicons
        accessible={false}
        name="alert-circle-outline"
        size={18}
        color={colors.error}
      />

      <Text
        accessible={false}
        style={styles.errorText}
      >
        {t(authErrorTranslationKey(error))}
      </Text>
    </View>
  );
}

function AccountRow({
  title,
  icon,
  testID,
  isArabic,
  onPress,
}: {
  title: string;
  icon: IoniconName;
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
        styles.accountRow,
        pressed
          ? styles.accountRowPressed
          : undefined,
      ]}
    >
      <Ionicons
        accessible={false}
        name={icon}
        size={23}
        color={colors.labnaGreen}
      />

      <Text style={styles.accountRowText}>
        {title}
      </Text>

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

function AccountDivider() {
  return <View style={styles.divider} />;
}

function isAuthFormValid({
  mode,
  name,
  phoneNumber,
  email,
  password,
}: {
  mode: AuthMode;
  name: string;
  phoneNumber: string;
  email: string;
  password: string;
}): boolean {
  const trimmedEmail = email.trim();

  if (
    !trimmedEmail.includes('@') ||
    trimmedEmail.includes(' ') ||
    !password
  ) {
    return false;
  }

  if (mode === 'login') {
    return true;
  }

  const trimmedName = name.trim();
  const trimmedPhone = phoneNumber.trim();

  return (
    trimmedName.length >= 2 &&
    trimmedName.length <= 120 &&
    /^\+[1-9]\d{7,14}$/.test(
      trimmedPhone,
    ) &&
    password.length >= 8
  );
}

export function authErrorTranslationKey(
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

  switch (error.code) {
    case 'INVALID_CREDENTIALS':
      return 'auth.error.invalidCredentials';
    case 'DUPLICATE_RESOURCE':
      return 'auth.error.duplicateAccount';
    case 'VALIDATION_ERROR':
      return 'auth.error.validation';
    case 'EXPIRED_SESSION':
      return 'auth.error.expiredSession';
    case 'UNAUTHORIZED':
      return 'auth.error.unauthorized';
    case 'INVALID_CURRENT_PASSWORD':
      return 'auth.error.invalidCurrentPassword';
    case 'PASSWORD_REUSE':
      return 'auth.error.passwordReuse';
    case 'INVALID_BASE_URL':
      return 'auth.error.configuration';
    default:
      return error.status === 401
        ? 'auth.error.unauthorized'
        : 'auth.error.server';
  }
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream35,
  },
  screenLTR: { direction: 'ltr' },
  screenRTL: { direction: 'rtl' },
  formContent: {
    gap: spacing.large,
    padding: spacing.large,
    paddingBottom: spacing.extraLarge,
  },
  formHeader: {
    alignItems: 'flex-start',
    gap: spacing.small,
  },
  subtitle: {
    ...typography.body,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  modeControl: {
    flexDirection: 'row',
    gap: spacing.extraSmall,
    padding: spacing.extraSmall,
    borderRadius: radii.medium,
    backgroundColor: colors.cream55,
  },
  modeOption: {
    minHeight: sizes.minimumTouchTarget,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.small,
    borderRadius: 12,
  },
  modeOptionSelected: {
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },
  modeOptionPressed: { opacity: 0.72 },
  modeText: {
    ...typography.headline,
    color: colors.labnaMuted,
    textAlign: 'center',
  },
  modeTextSelected: {
    color: colors.labnaGreen,
  },
  fields: { gap: spacing.medium },
  field: {
    ...typography.body,
    minHeight: 54,
    padding: spacing.medium,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    color: colors.labnaInk,
    backgroundColor: colors.white,
    textAlign: 'auto',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.small,
  },
  errorText: {
    ...typography.caption,
    flex: 1,
    color: colors.error,
    textAlign: 'auto',
  },
  accountContent: {
    gap: spacing.large,
    padding: spacing.medium,
    paddingBottom: spacing.extraLarge,
  },
  customerCard: {
    gap: spacing.small,
    padding: spacing.medium,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },
  customerName: {
    ...typography.title,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  customerEmail: {
    ...typography.body,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  customerPhone: {
    ...typography.caption,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  manageSection: { gap: spacing.small },
  sectionHeading: {
    ...typography.caption,
    paddingHorizontal: spacing.medium,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  manageCard: {
    overflow: 'hidden',
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },
  accountRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.small,
  },
  accountRowPressed: {
    backgroundColor: colors.cream55,
  },
  accountRowText: {
    ...typography.body,
    flex: 1,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginStart: 47,
    backgroundColor: colors.labnaBorder,
  },
  logoutButton: {
    minHeight: sizes.buttonMinimumHeight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.medium,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.error50,
    backgroundColor: colors.white,
  },
  logoutButtonPressed: {
    backgroundColor: colors.error10,
  },
  logoutButtonDisabled: { opacity: 0.45 },
  logoutText: {
    ...typography.headline,
    color: colors.error,
  },
});
