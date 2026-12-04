import React, {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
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

import {
  PrimaryButton,
} from '@src/components/buttons';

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
  spacing,
  typography,
} from '@src/theme';

import {
  authErrorTranslationKey,
} from './AccountScreen';

type ChangePasswordScreenProps =
  NativeStackScreenProps<
    MoreStackParamList,
    'ChangePassword'
  >;

type PasswordProblem =
  | 'account.passwordTooShort'
  | 'account.passwordTooLong'
  | 'account.passwordMismatch';

export function ChangePasswordScreen({
  navigation,
}: ChangePasswordScreenProps) {
  const { t, i18n } = useTranslation();
  const auth = useAuth();
  const [currentPassword, setCurrentPassword] =
    useState('');
  const [newPassword, setNewPassword] =
    useState('');
  const [confirmPassword, setConfirmPassword] =
    useState('');
  const [localErrorKey, setLocalErrorKey] =
    useState<PasswordProblem | null>(null);

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const canSubmit = useMemo(
    () =>
      currentPassword.length > 0 &&
      newPassword.length > 0 &&
      confirmPassword.length > 0,
    [
      confirmPassword,
      currentPassword,
      newPassword,
    ],
  );

  useEffect(() => {
    if (auth.status === 'unauthenticated') {
      navigation.goBack();
    }
  }, [auth.status, navigation]);

  async function submit() {
    setLocalErrorKey(null);

    const problem = validatePassword(
      newPassword,
      confirmPassword,
    );

    if (problem) {
      setLocalErrorKey(problem);
      return;
    }

    try {
      await auth.changePassword({
        currentPassword,
        newPassword,
      });
    } finally {
      // Passwords remain in memory only until the request finishes.
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  }

  const apiErrorKey = auth.lastError
    ? authErrorTranslationKey(auth.lastError)
    : null;
  const visibleErrorKey =
    localErrorKey ?? apiErrorKey;

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={[
        styles.screen,
        language === 'ar'
          ? styles.screenRTL
          : styles.screenLTR,
      ]}
    >
      <ScrollView
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <Text style={styles.sectionTitle}>
          {t('account.changePassword')}
        </Text>

        <View style={styles.card}>
          <PasswordInput
            label={t('account.currentPassword')}
            testID="account.currentPassword"
            value={currentPassword}
            textContentType="password"
            autoComplete="current-password"
            onChangeText={setCurrentPassword}
          />

          <PasswordInput
            label={t('account.newPassword')}
            testID="account.newPassword"
            value={newPassword}
            textContentType="newPassword"
            autoComplete="new-password"
            onChangeText={setNewPassword}
          />

          <PasswordInput
            label={t('account.confirmPassword')}
            testID="account.confirmPassword"
            value={confirmPassword}
            textContentType="newPassword"
            autoComplete="new-password"
            onChangeText={setConfirmPassword}
          />
        </View>

        {visibleErrorKey ? (
          <View
            accessible
            accessibilityLabel={t(visibleErrorKey)}
            testID={
              localErrorKey
                ? 'account.password.localError'
                : 'auth.error'
            }
            style={styles.errorNotice}
          >
            <Ionicons
              accessible={false}
              name="alert-circle-outline"
              size={18}
              color={colors.error}
            />

            <Text style={styles.errorNoticeText}>
              {t(visibleErrorKey)}
            </Text>
          </View>
        ) : null}

        <View style={styles.actionSection}>
          <PrimaryButton
            title={t('account.changePassword')}
            accessibilityLabel={t(
              'account.changePassword',
            )}
            testID="account.submitPassword"
            disabled={!canSubmit}
            isLoading={auth.isLoading}
            onPress={() => {
              submit().catch(() => undefined);
            }}
          />

          <Text style={styles.footerText}>
            {t(
              'account.passwordInvalidatesSession',
            )}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function PasswordInput({
  label,
  testID,
  value,
  textContentType,
  autoComplete,
  onChangeText,
}: {
  label: string;
  testID: string;
  value: string;
  textContentType: 'password' | 'newPassword';
  autoComplete: 'current-password' | 'new-password';
  onChangeText: (value: string) => void;
}) {
  return (
    <TextInput
      accessibilityLabel={label}
      placeholder={label}
      placeholderTextColor={colors.labnaMuted}
      autoCapitalize="none"
      autoCorrect={false}
      secureTextEntry
      textContentType={textContentType}
      autoComplete={autoComplete}
      testID={testID}
      value={value}
      onChangeText={onChangeText}
      style={styles.field}
    />
  );
}

function validatePassword(
  newPassword: string,
  confirmation: string,
): PasswordProblem | null {
  const length = Array.from(newPassword).length;

  if (length < 8) {
    return 'account.passwordTooShort';
  }

  if (length > 200) {
    return 'account.passwordTooLong';
  }

  if (newPassword !== confirmation) {
    return 'account.passwordMismatch';
  }

  return null;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream45,
  },
  screenLTR: { direction: 'ltr' },
  screenRTL: { direction: 'rtl' },
  content: {
    gap: spacing.small,
    padding: spacing.medium,
    paddingBottom: spacing.extraLarge,
  },
  sectionTitle: {
    ...typography.caption,
    paddingHorizontal: spacing.medium,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  card: {
    gap: spacing.medium,
    padding: spacing.medium,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },
  field: {
    ...typography.body,
    minHeight: 50,
    direction: 'ltr',
    paddingHorizontal: spacing.medium,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    color: colors.labnaInk,
    backgroundColor: colors.cream25,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  errorNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.small,
    marginTop: spacing.small,
    padding: spacing.medium,
    borderRadius: radii.medium,
    backgroundColor: colors.error10,
  },
  errorNoticeText: {
    ...typography.caption,
    flex: 1,
    color: colors.error,
    textAlign: 'auto',
  },
  actionSection: {
    gap: spacing.small,
    marginTop: spacing.medium,
  },
  footerText: {
    ...typography.caption,
    paddingHorizontal: spacing.medium,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
});
