import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Pressable,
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

import {
  authErrorTranslationKey,
} from './AccountScreen';

type EditProfileScreenProps =
  NativeStackScreenProps<
    MoreStackParamList,
    'EditProfile'
  >;

type ProfileDraft = {
  name: string;
  phoneNumber: string;
  email: string;
};

type ProfileField = keyof ProfileDraft;

type ProfileErrors = Partial<
  Record<ProfileField, string>
>;

export function EditProfileScreen({
  navigation,
}: EditProfileScreenProps) {
  const { t, i18n } = useTranslation();
  const auth = useAuth();
  const [draft, setDraft] =
    useState<ProfileDraft>(() => ({
      name: auth.customer?.name ?? '',
      phoneNumber:
        auth.customer?.phoneNumber ?? '',
      email: auth.customer?.email ?? '',
    }));
  const [didValidate, setDidValidate] =
    useState(false);

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const errors = useMemo(
    () => validateProfile(draft),
    [draft],
  );
  const isValid =
    Object.keys(errors).length === 0;

  const save = useCallback(async () => {
    setDidValidate(true);

    if (!isValid || auth.isLoading) {
      return;
    }

    const succeeded = await auth.updateProfile({
      name: draft.name,
      phoneNumber: draft.phoneNumber,
      email: draft.email,
    });

    if (succeeded) {
      navigation.goBack();
    }
  }, [auth, draft, isValid, navigation]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerBackVisible: false,
      // React Navigation requires component render callbacks here.
      // eslint-disable-next-line react/no-unstable-nested-components
      headerLeft: () => (
        <HeaderAction
          title={t('account.cancel')}
          testID="account.cancelProfile"
          onPress={() => {
            navigation.goBack();
          }}
        />
      ),
      // eslint-disable-next-line react/no-unstable-nested-components
      headerRight: () => (
        <HeaderAction
          title={t('account.save')}
          testID="account.saveProfile"
          disabled={!isValid || auth.isLoading}
          isLoading={auth.isLoading}
          onPress={() => {
            save().catch(() => undefined);
          }}
        />
      ),
    });
  }, [
    auth.isLoading,
    isValid,
    navigation,
    save,
    t,
  ]);

  useEffect(() => {
    if (auth.status === 'unauthenticated') {
      navigation.goBack();
    }
  }, [auth.status, navigation]);

  function updateField(
    field: ProfileField,
    value: string,
  ) {
    setDraft(current => ({
      ...current,
      [field]: value,
    }));
  }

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
          {t('account.profile')}
        </Text>

        <View style={styles.card}>
          <ProfileInput
            field="name"
            label={t('auth.name')}
            value={draft.name}
            textContentType="name"
            autoComplete="name"
            error={
              didValidate ? errors.name : undefined
            }
            onChangeText={value => {
              updateField('name', value);
            }}
          />

          <ProfileInput
            field="phoneNumber"
            label={t('auth.phone')}
            value={draft.phoneNumber}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            forceLTR
            error={
              didValidate
                ? errors.phoneNumber
                : undefined
            }
            onChangeText={value => {
              updateField('phoneNumber', value);
            }}
          />

          <ProfileInput
            field="email"
            label={t('auth.email')}
            value={draft.email}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            forceLTR
            error={
              didValidate ? errors.email : undefined
            }
            onChangeText={value => {
              updateField('email', value);
            }}
          />
        </View>

        {auth.lastError ? (
          <View
            accessible
            accessibilityLabel={t(
              authErrorTranslationKey(
                auth.lastError,
              ),
            )}
            testID="auth.error"
            style={styles.errorNotice}
          >
            <Ionicons
              accessible={false}
              name="alert-circle-outline"
              size={18}
              color={colors.error}
            />

            <Text style={styles.errorNoticeText}>
              {t(
                authErrorTranslationKey(
                  auth.lastError,
                ),
              )}
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function HeaderAction({
  title,
  testID,
  disabled = false,
  isLoading = false,
  onPress,
}: {
  title: string;
  testID: string;
  disabled?: boolean;
  isLoading?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{
        disabled,
        busy: isLoading,
      }}
      disabled={disabled}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.headerAction,
        disabled ? styles.disabled : undefined,
        pressed ? styles.pressed : undefined,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator
          accessible={false}
          size="small"
          color={colors.labnaGreen}
        />
      ) : (
        <Text style={styles.headerActionText}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

function ProfileInput({
  field,
  label,
  value,
  error,
  keyboardType = 'default',
  textContentType,
  autoComplete,
  forceLTR = false,
  onChangeText,
}: {
  field: ProfileField;
  label: string;
  value: string;
  error?: string;
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
  textContentType: React.ComponentProps<
    typeof TextInput
  >['textContentType'];
  autoComplete: React.ComponentProps<
    typeof TextInput
  >['autoComplete'];
  forceLTR?: boolean;
  onChangeText: (value: string) => void;
}) {
  const { t } = useTranslation();

  return (
    <View style={styles.fieldContainer}>
      <TextInput
        accessibilityLabel={label}
        placeholder={label}
        placeholderTextColor={colors.labnaMuted}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={keyboardType}
        textContentType={textContentType}
        autoComplete={autoComplete}
        testID={`account.${field === 'phoneNumber' ? 'phone' : field}`}
        value={value}
        onChangeText={onChangeText}
        style={[
          styles.field,
          forceLTR ? styles.ltrField : undefined,
          error ? styles.fieldInvalid : undefined,
        ]}
      />

      {error ? (
        <View
          testID={`account.field.${field}.error`}
          style={styles.fieldErrorRow}
        >
          <Ionicons
            accessible={false}
            name="alert-circle-outline"
            size={15}
            color={colors.error}
          />

          <Text style={styles.fieldErrorText}>
            {t(error)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function validateProfile(
  draft: ProfileDraft,
): ProfileErrors {
  const errors: ProfileErrors = {};
  const name = draft.name.trim();
  const phoneNumber = draft.phoneNumber.trim();
  const email = draft.email.trim();

  if (name.length < 2 || name.length > 120) {
    errors.name = 'profile.error.nameRange';
  }

  if (!/^\+[1-9]\d{7,14}$/.test(phoneNumber)) {
    errors.phoneNumber =
      'profile.error.phoneInvalid';
  }

  if (
    !email.includes('@') ||
    email.includes(' ')
  ) {
    errors.email = 'profile.error.emailInvalid';
  }

  return errors;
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
  fieldContainer: { gap: spacing.extraSmall },
  field: {
    ...typography.body,
    minHeight: 50,
    paddingHorizontal: spacing.medium,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    color: colors.labnaInk,
    backgroundColor: colors.cream25,
    textAlign: 'auto',
  },
  ltrField: {
    direction: 'ltr',
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  fieldInvalid: { borderColor: colors.error },
  fieldErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.extraSmall,
  },
  fieldErrorText: {
    ...typography.caption,
    flex: 1,
    color: colors.error,
    textAlign: 'auto',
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
  headerAction: {
    minWidth: sizes.minimumTouchTarget,
    minHeight: sizes.minimumTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.extraSmall,
  },
  headerActionText: {
    ...typography.body,
    color: colors.labnaGreen,
  },
  disabled: { opacity: 0.42 },
  pressed: { opacity: 0.65 },
});
