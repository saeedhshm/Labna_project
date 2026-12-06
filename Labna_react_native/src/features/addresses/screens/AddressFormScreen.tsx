import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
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
  CustomerAddress,
  CustomerAddressInput,
} from '@src/api/contracts/auth';

import {
  ErrorState,
  LoadingState,
} from '@src/components/states/ScreenStates';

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

import {
  addressErrorTranslationKey,
} from './AddressesScreen';
import { LocationMap } from '@src/components/LocationMap';
import { AddressMapActions } from '../AddressMapActions';

type AddressFormScreenProps =
  NativeStackScreenProps<
    MoreStackParamList,
    'AddressForm'
  >;

type AddressDraft = {
  coordinate?: CustomerAddress['coordinate'];
  label: string;
  city: string;
  area: string;
  street: string;
  building: string;
  floor: string;
  apartment: string;
  recipientName: string;
  phoneNumber: string;
  notes: string;
  isDefault: boolean;
};

type AddressField = Exclude<
  keyof AddressDraft,
  'isDefault' | 'coordinate'
>;

type AddressErrors = Partial<
  Record<AddressField, string>
>;

export function AddressFormScreen({
  navigation,
  route,
}: AddressFormScreenProps) {
  const { t, i18n } = useTranslation();
  const auth = useAuth();
  const store = useAddresses();

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const editAddressID =
    route.params.mode === 'edit'
      ? route.params.addressId
      : null;
  const isEdit = editAddressID !== null;
  const editingAddress = editAddressID
    ? store.addresses.find(
        address =>
          address.id === editAddressID,
      ) ?? null
    : null;

  const [draft, setDraft] =
    useState<AddressDraft>(() =>
      addressDraft(
        editingAddress,
        auth.customer?.name ?? '',
        auth.customer?.phoneNumber ?? '',
      ),
    );

  const [didValidate, setDidValidate] =
    useState(false);
  const loadedID = useRef(editingAddress?.id);
  useEffect(() => {
    if (editingAddress && loadedID.current !== editingAddress.id) {
      loadedID.current = editingAddress.id;
      setDraft(addressDraft(editingAddress, auth.customer?.name ?? '', auth.customer?.phoneNumber ?? ''));
    }
  }, [editingAddress, auth.customer?.name, auth.customer?.phoneNumber]);

  const errors = useMemo(
    () => validateAddress(draft),
    [draft],
  );

  const save = useCallback(async () => {
    setDidValidate(true);

    if (
      Object.keys(errors).length ||
      (isEdit && !editingAddress)
    ) {
      return;
    }

    const input = addressInput(draft);
    const succeeded = isEdit && editingAddress
      ? await store.update(
          editingAddress.id,
          input,
        )
      : await store.add(input);

    if (succeeded) {
      navigation.goBack();
    }
  }, [
    draft,
    editingAddress,
    errors,
    isEdit,
    navigation,
    store,
  ]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: t(
        isEdit
          ? 'addresses.form.editTitle'
          : 'addresses.form.addTitle',
      ),
      headerBackVisible: false,
      // React Navigation requires component render callbacks here.
      // eslint-disable-next-line react/no-unstable-nested-components
      headerLeft: () => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(
            'addresses.cancel',
          )}
          testID="addresses.cancel"
          onPress={() => {
            navigation.goBack();
          }}
          style={styles.headerAction}
        >
          <Text style={styles.headerActionText}>
            {t('addresses.cancel')}
          </Text>
        </Pressable>
      ),
      // eslint-disable-next-line react/no-unstable-nested-components
      headerRight: () => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(
            'addresses.save',
          )}
          accessibilityState={{
            disabled:
              store.mutation === 'save' ||
              (isEdit && !editingAddress),
            busy: store.mutation === 'save',
          }}
          disabled={
            store.mutation === 'save' ||
            (isEdit && !editingAddress)
          }
          testID="addresses.save"
          onPress={() => {
            save().catch(() => undefined);
          }}
          style={styles.headerAction}
        >
          {store.mutation === 'save' ? (
            <ActivityIndicator
              accessible={false}
              size="small"
              color={colors.labnaGreen}
            />
          ) : (
            <Text style={styles.headerActionText}>
              {t('addresses.save')}
            </Text>
          )}
        </Pressable>
      ),
    });
  }, [
    editingAddress,
    isEdit,
    navigation,
    save,
    store.mutation,
    t,
  ]);

  useEffect(() => {
    if (auth.status === 'unauthenticated') {
      navigation.goBack();
    }
  }, [auth.status, navigation]);

  function updateField(
    field: AddressField,
    value: string,
  ) {
    setDraft(current => ({
      ...current,
      [field]: value,
    }));
  }

  if (
    isEdit &&
    !editingAddress &&
    (store.phase === 'idle' ||
      store.phase === 'loading')
  ) {
    return (
      <LoadingState
        title={t('addresses.loading')}
      />
    );
  }

  if (isEdit && !editingAddress) {
    return (
      <ErrorState
        title={t('data.error.title')}
        message={t('data.error.general')}
        retryTitle={t('addresses.cancel')}
        onRetry={() => {
          navigation.goBack();
        }}
      />
    );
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
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {store.lastError ? (
          <View
            testID="addresses.form.error"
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
                addressErrorTranslationKey(
                  store.lastError,
                ),
              )}
            </Text>
          </View>
        ) : null}

        <FormSection
          title={t('addresses.section.details')}
        >
          <AddressFieldInput
            field="label"
            label={t('addresses.label')}
            value={draft.label}
            error={
              didValidate
                ? errors.label
                : undefined
            }
            onChangeText={value => {
              updateField('label', value);
            }}
          />

          <AddressFieldInput
            field="city"
            label={t('addresses.city')}
            value={draft.city}
            error={
              didValidate
                ? errors.city
                : undefined
            }
            onChangeText={value => {
              updateField('city', value);
            }}
          />

          <AddressFieldInput
            field="area"
            label={t('addresses.area')}
            value={draft.area}
            error={
              didValidate
                ? errors.area
                : undefined
            }
            onChangeText={value => {
              updateField('area', value);
            }}
          />

          <AddressFieldInput
            field="street"
            label={t('addresses.street')}
            value={draft.street}
            error={
              didValidate
                ? errors.street
                : undefined
            }
            onChangeText={value => {
              updateField('street', value);
            }}
          />

          <AddressFieldInput
            field="building"
            label={t('addresses.building')}
            value={draft.building}
            error={
              didValidate
                ? errors.building
                : undefined
            }
            onChangeText={value => {
              updateField('building', value);
            }}
          />

          <Text>{t('map.hint')}</Text>
          <LocationMap label={t('map.hint')} coordinate={draft.coordinate} onSelect={coordinate => setDraft(current => ({ ...current, coordinate }))} />
          <AddressMapActions key={JSON.stringify([draft.city, draft.area, draft.street, draft.coordinate])} address={draft} onChange={patch => setDraft(current => ({ ...current, ...patch }))} />
          <AddressFieldInput
            field="floor"
            label={t('addresses.floor')}
            value={draft.floor}
            error={
              didValidate
                ? errors.floor
                : undefined
            }
            onChangeText={value => {
              updateField('floor', value);
            }}
          />

          <AddressFieldInput
            field="apartment"
            label={t('addresses.apartment')}
            value={draft.apartment}
            error={
              didValidate
                ? errors.apartment
                : undefined
            }
            onChangeText={value => {
              updateField('apartment', value);
            }}
          />
        </FormSection>

        <FormSection
          title={t('addresses.section.contact')}
        >
          <AddressFieldInput
            field="recipientName"
            label={t('addresses.recipientName')}
            value={draft.recipientName}
            textContentType="name"
            error={
              didValidate
                ? errors.recipientName
                : undefined
            }
            onChangeText={value => {
              updateField('recipientName', value);
            }}
          />

          <AddressFieldInput
            field="phoneNumber"
            label={t('addresses.phoneNumber')}
            value={draft.phoneNumber}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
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
        </FormSection>

        <FormSection
          title={t('addresses.section.notes')}
        >
          <AddressFieldInput
            field="notes"
            label={t('addresses.notes')}
            value={draft.notes}
            multiline
            error={
              didValidate
                ? errors.notes
                : undefined
            }
            onChangeText={value => {
              updateField('notes', value);
            }}
          />
        </FormSection>

        <View style={styles.defaultSection}>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>
              {t('addresses.makeDefault')}
            </Text>

            <Switch
              accessibilityLabel={t(
                'addresses.makeDefault',
              )}
              testID="addresses.field.isDefault"
              value={draft.isDefault}
              trackColor={{
                false: colors.labnaBorder,
                true: colors.green82,
              }}
              thumbColor={colors.white}
              onValueChange={value => {
                setDraft(current => ({
                  ...current,
                  isDefault: value,
                }));
              }}
            />
          </View>

          <Text style={styles.hintText}>
            {t('addresses.makeDefaultHint')}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function FormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>
        {title}
      </Text>

      <View style={styles.sectionCard}>
        {children}
      </View>
    </View>
  );
}

function AddressFieldInput({
  field,
  label,
  value,
  error,
  keyboardType = 'default',
  textContentType,
  multiline = false,
  forceLTR = false,
  onChangeText,
}: {
  field: AddressField;
  label: string;
  value: string;
  error?: string;
  keyboardType?:
    | 'default'
    | 'phone-pad';
  textContentType?: React.ComponentProps<
    typeof TextInput
  >['textContentType'];
  multiline?: boolean;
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
        autoCapitalize={
          forceLTR ? 'none' : 'sentences'
        }
        autoCorrect={false}
        keyboardType={keyboardType}
        textContentType={textContentType}
        multiline={multiline}
        textAlignVertical={
          multiline ? 'top' : 'center'
        }
        testID={`addresses.field.${field}`}
        value={value}
        onChangeText={onChangeText}
        style={[
          styles.field,
          multiline ? styles.notesField : undefined,
          forceLTR ? styles.ltrField : undefined,
          error ? styles.fieldError : undefined,
        ]}
      />

      {error ? (
        <View
          testID={`addresses.field.${field}.error`}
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

function addressDraft(
  address: CustomerAddress | null,
  customerName: string,
  customerPhone: string,
): AddressDraft {
  return {
    label: address?.label ?? '',
    coordinate: address?.coordinate,
    city: address?.city ?? '',
    area: address?.area ?? '',
    street: address?.street ?? '',
    building: address?.building ?? '',
    floor: address?.floor ?? '',
    apartment: address?.apartment ?? '',
    recipientName:
      address?.recipientName ?? customerName,
    phoneNumber:
      address?.phoneNumber ?? customerPhone,
    notes: address?.notes ?? '',
    isDefault: address?.isDefault ?? false,
  };
}

function validateAddress(
  draft: AddressDraft,
): AddressErrors {
  const errors: AddressErrors = {};
  const label = draft.label.trim();
  const city = draft.city.trim();
  const area = draft.area.trim();
  const street = draft.street.trim();
  const building = draft.building.trim();
  const floor = draft.floor.trim();
  const apartment = draft.apartment.trim();
  const notes = draft.notes.trim();
  const recipient = draft.recipientName.trim();
  const phone = draft.phoneNumber.trim();

  if (label.length < 1 || label.length > 80) {
    errors.label = 'addresses.error.labelRange';
  }

  if (city.length < 2 || city.length > 100) {
    errors.city = 'addresses.error.cityAreaRange';
  }

  if (area.length < 2 || area.length > 100) {
    errors.area = 'addresses.error.cityAreaRange';
  }

  if (street.length < 3 || street.length > 200) {
    errors.street = 'addresses.error.streetRange';
  }

  if (
    building.length < 1 ||
    building.length > 50
  ) {
    errors.building =
      'addresses.error.buildingRange';
  }

  if (floor.length > 50) {
    errors.floor = 'addresses.error.optionalMax';
  }

  if (apartment.length > 50) {
    errors.apartment =
      'addresses.error.optionalMax';
  }

  if (notes.length > 500) {
    errors.notes = 'addresses.error.notesMax';
  }

  if (
    recipient &&
    (recipient.length < 2 ||
      recipient.length > 120)
  ) {
    errors.recipientName =
      'addresses.error.recipientRange';
  }

  if (
    phone &&
    !/^\+[1-9]\d{7,14}$/.test(phone)
  ) {
    errors.phoneNumber =
      'addresses.error.phoneInvalid';
  }

  return errors;
}

function addressInput(
  draft: AddressDraft,
): CustomerAddressInput {
  const recipientName =
    draft.recipientName.trim();
  const phoneNumber = draft.phoneNumber.trim();

  return {
    label: draft.label.trim(),
    coordinate: draft.coordinate,
    city: draft.city.trim(),
    area: draft.area.trim(),
    street: draft.street.trim(),
    building: draft.building.trim(),
    floor: draft.floor.trim(),
    apartment: draft.apartment.trim(),
    notes: draft.notes.trim(),
    ...(recipientName ? { recipientName } : {}),
    ...(phoneNumber ? { phoneNumber } : {}),
    isDefault: draft.isDefault,
  };
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream45,
  },
  screenLTR: { direction: 'ltr' },
  screenRTL: { direction: 'rtl' },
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
  content: {
    gap: spacing.large,
    padding: spacing.medium,
    paddingBottom: spacing.extraLarge,
  },
  errorNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.small,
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
  sectionContainer: { gap: spacing.small },
  sectionTitle: {
    ...typography.caption,
    paddingHorizontal: spacing.medium,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  sectionCard: {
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
  notesField: {
    minHeight: 90,
    paddingVertical: spacing.medium,
  },
  ltrField: {
    direction: 'ltr',
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  fieldError: { borderColor: colors.error },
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
  defaultSection: {
    gap: spacing.small,
    padding: spacing.medium,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },
  switchRow: {
    minHeight: sizes.minimumTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },
  switchLabel: {
    ...typography.body,
    flex: 1,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  hintText: {
    ...typography.caption,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
});
