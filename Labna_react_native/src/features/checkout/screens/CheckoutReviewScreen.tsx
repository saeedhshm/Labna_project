import React, {
  useEffect,
  useMemo,
  useRef,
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
  BottomTabNavigationProp,
} from '@react-navigation/bottom-tabs';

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
  checkoutApi,
} from '@src/api/checkoutApi';

import type {
  CustomerAddress,
} from '@src/api/contracts/auth';

import type {
  CheckoutRequest,
} from '@src/api/contracts/checkout';

import type {
  CartValidationReason,
} from '@src/api/contracts/cart';

import {
  PriceText,
  ProductImage,
} from '@src/components/catalog';

import {
  SecondaryButton,
} from '@src/components/buttons';

import {
  ApiError,
} from '@src/core/api/ApiError';

import {
  useAuth,
} from '@src/features/auth/AuthContext';

import {
  useCart,
  useCartValidation,
  type CartItem,
} from '@src/features/cart';

import {
  localizedText,
} from '@src/features/catalog/catalogFormatting';

import type {
  AppLanguage,
} from '@src/i18n';

import type {
  CartStackParamList,
  MainTabParamList,
} from '@src/navigation/navigationTypes';

import {
  colors,
  radii,
  spacing,
  typography,
} from '@src/theme';

type CheckoutReviewScreenProps =
  NativeStackScreenProps<
    CartStackParamList,
    'CheckoutReview'
  >;

type MainTabNavigation =
  BottomTabNavigationProp<MainTabParamList>;

type ContactDraft = {
  name: string;
  phoneNumber: string;
  email: string;
};

type ContactErrors = Partial<
  Record<keyof ContactDraft, string>
>;

type CheckoutFailureKey =
  | 'checkout.error.empty'
  | 'checkout.error.missingAddress'
  | 'checkout.error.invalidContact'
  | 'checkout.error.cartChanged'
  | 'checkout.error.sessionExpired'
  | 'checkout.error.offline'
  | 'checkout.error.server'
  | 'checkout.error.configuration'
  | 'checkout.error.productUnavailable'
  | 'checkout.error.variantUnavailable'
  | 'checkout.error.insufficientStock'
  | 'checkout.error.invalidBranch'
  | 'checkout.error.noPickupBranch'
  | 'checkout.error.payment'
  | 'checkout.error.rejected';

export function CheckoutReviewScreen({
  navigation,
}: CheckoutReviewScreenProps) {
  const { t, i18n } = useTranslation();
  const auth = useAuth();
  const cart = useCart();
  const validation = useCartValidation();

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const isArabic = language === 'ar';
  const addresses =
    auth.customer?.addresses ?? [];

  const [selectedAddressID,
    setSelectedAddressID] =
    useState<string | null>(null);

  const [contact, setContact] =
    useState<ContactDraft>({
      name: '',
      phoneNumber: '',
      email: '',
    });

  const [couponCode, setCouponCode] =
    useState('');

  const [notes, setNotes] = useState('');
  const [didValidate, setDidValidate] =
    useState(false);

  const [failureKey, setFailureKey] =
    useState<CheckoutFailureKey | null>(
      null,
    );

  const [failureDetailKey,
    setFailureDetailKey] =
    useState<string | null>(null);

  const [availableQuantity,
    setAvailableQuantity] =
    useState<number | null>(null);

  const [phase, setPhase] = useState<
    'idle' | 'validating' | 'submitting'
  >('idle');

  const submissionRef = useRef(false);
  const validateRef = useRef(
    validation.validate,
  );
  const resetValidationRef = useRef(
    validation.reset,
  );
  const preparedCustomerIDRef =
    useRef<string | null>(null);

  useEffect(() => {
    const customer = auth.customer;

    if (
      !customer ||
      preparedCustomerIDRef.current ===
        customer.id
    ) {
      return;
    }

    preparedCustomerIDRef.current =
      customer.id;

    setContact({
      name: customer.name,
      phoneNumber: customer.phoneNumber,
      email: customer.email,
    });

    const defaultAddress =
      customer.addresses.find(
        address => address.isDefault,
      ) ?? customer.addresses[0];

    setSelectedAddressID(
      defaultAddress?.id ?? null,
    );
  }, [auth.customer]);

  useEffect(() => {
    validateRef.current =
      validation.validate;
    resetValidationRef.current =
      validation.reset;
  }, [
    validation.reset,
    validation.validate,
  ]);

  useEffect(() => {
    if (cart.items.length) {
      validateRef.current().catch(
        () => undefined,
      );
    } else {
      resetValidationRef.current();
    }
  }, [cart.items.length]);

  const firstBlockingReason =
    validation.blockingItems[0]?.reason;

  useEffect(() => {
    if (
      failureKey ===
      'checkout.error.cartChanged'
    ) {
      setFailureDetailKey(
        cartReasonTranslationKey(
          firstBlockingReason,
        ),
      );
    }
  }, [failureKey, firstBlockingReason]);

  const selectedAddress =
    addresses.find(
      address =>
        address.id === selectedAddressID,
    ) ?? null;

  const contactErrors = useMemo(
    () => validateContact(contact),
    [contact],
  );

  const isBusy = phase !== 'idle';
  const subtotalMinor =
    validation.subtotalMinor ??
    cart.totalMinor;

  const currencyCode =
    validation.currencyCode ??
    cart.currencyCode;

  function updateContact(
    field: keyof ContactDraft,
    value: string,
  ) {
    setContact(current => ({
      ...current,
      [field]: value,
    }));
    setDidValidate(true);
    setFailureKey(null);
    setFailureDetailKey(null);
    setAvailableQuantity(null);
  }

  function manageAddresses() {
    navigation
      .getParent<MainTabNavigation>()
      ?.navigate('MoreTab');
  }

  async function submit() {
    if (submissionRef.current) {
      return;
    }

    setDidValidate(true);
    setFailureKey(null);
    setFailureDetailKey(null);
    setAvailableQuantity(null);

    if (!cart.items.length) {
      setFailureKey('checkout.error.empty');
      return;
    }

    if (!selectedAddress) {
      setFailureKey(
        'checkout.error.missingAddress',
      );
      return;
    }

    if (Object.keys(contactErrors).length) {
      setFailureKey(
        'checkout.error.invalidContact',
      );
      return;
    }

    submissionRef.current = true;
    setPhase('validating');

    const confirmed =
      await validation.validate();

    if (!confirmed) {
      setFailureKey(
        'checkout.error.cartChanged',
      );
      setPhase('idle');
      submissionRef.current = false;
      return;
    }

    const request = buildCheckoutRequest({
      contact,
      address: selectedAddress,
      notes,
      couponCode,
      items: cart.items,
    });

    setPhase('submitting');

    try {
      const response =
        await checkoutApi.submit(request);

      cart.removeAll();
      validation.reset();

      navigation.navigate(
        'OrderSuccess',
        {
          orderId: response.data.id,
        },
      );
    } catch (error) {
      setFailureKey(
        checkoutFailureKey(error),
      );
      setAvailableQuantity(
        availableQuantityFrom(error),
      );

      if (
        error instanceof ApiError &&
        error.status === 401
      ) {
        await auth.logout();
      }
    } finally {
      setPhase('idle');
      submissionRef.current = false;
    }
  }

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
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <ValidationNotice />

        <CheckoutSection
          title={t('checkout.address.title')}
        >
          {addresses.length ? (
            addresses.map((address, index) => (
              <React.Fragment key={address.id}>
                <AddressRow
                  address={address}
                  selected={
                    selectedAddressID ===
                    address.id
                  }
                  onPress={() => {
                    setSelectedAddressID(
                      address.id,
                    );
                    setFailureKey(null);
                    setFailureDetailKey(null);
                    setAvailableQuantity(null);
                  }}
                />

                {index <
                addresses.length - 1 ? (
                  <View style={styles.divider} />
                ) : null}
              </React.Fragment>
            ))
          ) : (
            <View style={styles.emptyAddress}>
              <Text style={styles.mutedText}>
                {t('checkout.address.empty')}
              </Text>

              <SecondaryButton
                title={t(
                  'checkout.address.manage',
                )}
                testID="checkout.address.manage"
                onPress={manageAddresses}
              />
            </View>
          )}
        </CheckoutSection>

        <CheckoutSection
          title={t('checkout.contact.title')}
        >
          <ContactField
            label={t('checkout.contact.name')}
            value={contact.name}
            testID="checkout.contact.name"
            error={
              didValidate
                ? contactErrors.name
                : undefined
            }
            onChangeText={value => {
              updateContact('name', value);
            }}
          />

          <ContactField
            label={t('checkout.contact.phone')}
            value={contact.phoneNumber}
            keyboardType="phone-pad"
            testID="checkout.contact.phone"
            error={
              didValidate
                ? contactErrors.phoneNumber
                : undefined
            }
            onChangeText={value => {
              updateContact(
                'phoneNumber',
                value,
              );
            }}
          />

          <ContactField
            label={t('checkout.contact.email')}
            value={contact.email}
            keyboardType="email-address"
            autoCapitalize="none"
            testID="checkout.contact.email"
            error={
              didValidate
                ? contactErrors.email
                : undefined
            }
            onChangeText={value => {
              updateContact('email', value);
            }}
          />
        </CheckoutSection>

        <CheckoutSection
          title={t('checkout.payment.title')}
        >
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{
              selected: true,
            }}
            testID="checkout.payment.cash_on_delivery"
            onPress={() => {
              setFailureKey(null);
              setFailureDetailKey(null);
              setAvailableQuantity(null);
            }}
            style={styles.paymentRow}
          >
            <Ionicons
              accessible={false}
              name="radio-button-on"
              size={22}
              color={colors.labnaGreen}
            />

            <Text style={styles.bodyText}>
              {t('checkout.payment.cod')}
            </Text>
          </Pressable>
        </CheckoutSection>

        <CheckoutSection
          title={t('checkout.coupon.title')}
        >
          <TextInput
            accessibilityLabel={t(
              'checkout.coupon.placeholder',
            )}
            placeholder={t(
              'checkout.coupon.placeholder',
            )}
            placeholderTextColor={
              colors.labnaMuted
            }
            autoCapitalize="characters"
            autoCorrect={false}
            testID="checkout.coupon.field"
            value={couponCode}
            onChangeText={value => {
              setCouponCode(value);
              setFailureKey(null);
              setFailureDetailKey(null);
              setAvailableQuantity(null);
            }}
            style={styles.textField}
          />

          <Text
            testID="checkout.coupon.hint"
            style={styles.hintText}
          >
            {t('checkout.coupon.hint')}
          </Text>
        </CheckoutSection>

        <CheckoutSection
          title={t('checkout.products')}
        >
          {cart.lines.map((line, index) => {
            const verdict =
              validation.verdictFor(
                line.item.productID,
                line.item.variantID,
              );

            const lineTotal = verdict
              ? verdict.lineTotalMinor
              : line.currentSubtotalMinor;

            return (
              <React.Fragment key={line.id}>
                <View style={styles.orderLine}>
                  <View style={styles.orderImage}>
                    <ProductImage
                      url={
                        verdict?.imageURL ??
                        line.product
                          ?.imageURLs[0]
                      }
                    />
                  </View>

                  <View style={styles.orderCopy}>
                    <Text style={styles.orderName}>
                      {localizedText(
                        verdict?.productName ??
                          line.product?.name ??
                          line.item.productName,
                        language,
                      )}
                    </Text>

                    <Text style={styles.hintText}>
                      {localizedText(
                        verdict?.variantLabel ??
                          line.variant?.label ??
                          line.item.variantLabel,
                        language,
                      )}
                    </Text>

                    <Text style={styles.hintText}>
                      {t('checkout.quantity', {
                        count: line.item.quantity,
                      })}
                    </Text>
                  </View>

                  {lineTotal !== null ? (
                    <PriceText
                      minorUnits={lineTotal}
                      currencyCode={currencyCode}
                    />
                  ) : null}
                </View>

                {index < cart.lines.length - 1 ? (
                  <View style={styles.divider} />
                ) : null}
              </React.Fragment>
            );
          })}
        </CheckoutSection>

        <View style={styles.notesSection}>
          <Text style={styles.sectionTitle}>
            {t('checkout.notes')}
          </Text>

          <TextInput
            accessibilityLabel={t(
              'checkout.notes',
            )}
            multiline
            textAlignVertical="top"
            maxLength={500}
            testID="checkout.notes"
            value={notes}
            onChangeText={setNotes}
            style={styles.notesField}
          />

          <Text style={styles.hintText}>
            {t('checkout.notesHint')}
          </Text>
        </View>

        <View style={styles.totals}>
          <SummaryRow
            label={t('cart.units')}
            value={new Intl.NumberFormat(
              language,
            ).format(cart.totalQuantity)}
          />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryHeadline}>
              {t('checkout.total.items')}
            </Text>

            <PriceText
              minorUnits={subtotalMinor}
              currencyCode={currencyCode}
            />
          </View>

          <Text
            testID="checkout.total.pending"
            style={styles.hintText}
          >
            {t('checkout.total.pending')}
          </Text>
        </View>

        {failureKey ? (
          <View
            testID="checkout.error"
            style={styles.failure}
          >
            <Ionicons
              accessible={false}
              name="warning"
              size={21}
              color={colors.warning}
            />

            <Text style={styles.failureText}>
              {t(failureKey)}

              {failureDetailKey ? (
                <Text style={styles.failureDetailText}>
                  {'\n'}{t(failureDetailKey)}
                </Text>
              ) : null}

              {availableQuantity !== null ? (
                <Text style={styles.failureDetailText}>
                  {'\n'}{t('cart.availableUnits', {
                    count: availableQuantity,
                  })}
                </Text>
              ) : null}
            </Text>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(
            'checkout.confirm',
          )}
          accessibilityState={{
            disabled:
              isBusy ||
              !cart.items.length ||
              !validation.isCheckoutReady,
            busy: isBusy,
          }}
          testID="checkout.confirm"
          disabled={
            isBusy ||
            !cart.items.length ||
            !validation.isCheckoutReady
          }
          onPress={() => {
            submit().catch(() => undefined);
          }}
          style={({ pressed }) => [
            styles.confirmButton,
            isBusy ||
            !cart.items.length ||
            !validation.isCheckoutReady
              ? styles.confirmButtonDisabled
              : undefined,
            pressed
              ? styles.confirmButtonPressed
              : undefined,
          ]}
        >
          {isBusy ? (
            <View
              testID="checkout.busy"
              style={styles.busyContent}
            >
              <ActivityIndicator
                accessible={false}
                color={colors.white}
              />

              <Text style={styles.confirmText}>
                {t(
                  phase === 'submitting'
                    ? 'checkout.processing'
                    : 'checkout.checking',
                  )}
              </Text>
            </View>
          ) : (
            <Text style={styles.confirmText}>
              {t('checkout.confirm')}
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function ValidationNotice() {
  const { t } = useTranslation();
  const validation = useCartValidation();

  let text: string;
  let iconName: React.ComponentProps<
    typeof Ionicons
  >['name'];
  let good = false;

  if (validation.isValidating) {
    text = t('cart.validation.checking');
    iconName = 'sync-outline';
  } else if (validation.isCheckoutReady) {
    text = t('cart.validation.ready');
    iconName = 'checkmark-circle';
    good = true;
  } else if (validation.phase === 'failed') {
    text = t(
      validation.lastErrorIsOffline
        ? 'cart.validation.offline'
        : 'cart.validation.failed',
    );
    iconName = 'cloud-offline-outline';
  } else if (validation.blockingItems.length) {
    text = t('cart.validation.blocked');
    iconName = 'warning';
  } else {
    return null;
  }

  return (
    <View
      testID="checkout.validation.notice"
      style={[
        styles.validationNotice,
        good
          ? styles.validationGood
          : styles.validationWarning,
      ]}
    >
      <Ionicons
        accessible={false}
        name={iconName}
        size={22}
        color={
          good
            ? colors.labnaGreen
            : colors.warning
        }
      />

      <Text
        style={[
          styles.validationText,
          good
            ? styles.validationGoodText
            : styles.validationWarningText,
        ]}
      >
        {text}
      </Text>
    </View>
  );
}

function CheckoutSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function AddressRow({
  address,
  selected,
  onPress,
}: {
  address: CustomerAddress;
  selected: boolean;
  onPress: () => void;
}) {
  const { t } = useTranslation();

  const addressText = [
    address.city,
    address.area,
    address.street,
    address.building,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      testID={`checkout.address.${address.id}`}
      onPress={onPress}
      style={styles.addressRow}
    >
      <Ionicons
        accessible={false}
        name={
          selected
            ? 'radio-button-on'
            : 'radio-button-off'
        }
        size={22}
        color={
          selected
            ? colors.labnaGreen
            : colors.labnaMuted
        }
      />

      <View style={styles.addressCopy}>
        <View style={styles.addressTitleRow}>
          <Text style={styles.addressTitle}>
            {address.label}
          </Text>

          {address.isDefault ? (
            <Text style={styles.defaultBadge}>
              {t('addresses.default')}
            </Text>
          ) : null}
        </View>

        <Text style={styles.mutedText}>
          {addressText}
        </Text>
      </View>
    </Pressable>
  );
}

type ContactFieldProps = {
  label: string;
  value: string;
  error?: string;
  testID: string;
  keyboardType?:
    | 'default'
    | 'phone-pad'
    | 'email-address';
  autoCapitalize?:
    | 'none'
    | 'sentences'
    | 'words'
    | 'characters';
  onChangeText: (value: string) => void;
};

function ContactField({
  label,
  value,
  error,
  testID,
  keyboardType = 'default',
  autoCapitalize = 'words',
  onChangeText,
}: ContactFieldProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.fieldContainer}>
      <TextInput
        accessibilityLabel={label}
        placeholder={label}
        placeholderTextColor={colors.labnaMuted}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={keyboardType === 'default'}
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        style={[
          styles.textField,
          error
            ? styles.textFieldError
            : undefined,
        ]}
      />

      {error ? (
        <View
          testID={`${testID}.error`}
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

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.bodyText}>
        {label}
      </Text>
      <Text style={styles.bodyText}>
        {value}
      </Text>
    </View>
  );
}

function validateContact(
  contact: ContactDraft,
): ContactErrors {
  const errors: ContactErrors = {};
  const name = contact.name.trim();
  const phone = contact.phoneNumber.trim();
  const email = contact.email.trim();

  if (name.length < 2 || name.length > 120) {
    errors.name = 'profile.error.nameRange';
  }

  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    errors.phoneNumber =
      'profile.error.phoneInvalid';
  }

  if (!email.includes('@') || email.includes(' ')) {
    errors.email =
      'profile.error.emailInvalid';
  }

  return errors;
}

function buildCheckoutRequest({
  contact,
  address,
  notes,
  couponCode,
  items,
}: {
  contact: ContactDraft;
  address: CustomerAddress;
  notes: string;
  couponCode: string;
  items: CartItem[];
}): CheckoutRequest {
  const combinedNotes = [
    address.notes?.trim(),
    notes.trim(),
  ]
    .filter(Boolean)
    .join('\n')
    .slice(0, 500);

  const email = contact.email.trim();

  return {
    customer: {
      name: contact.name.trim(),
      phoneNumber:
        contact.phoneNumber.trim(),
      ...(email ? { email } : {}),
    },
    address: {
      city: address.city,
      area: address.area,
      street: address.street,
      coordinate: address.coordinate,
      building: address.building,
      floor: address.floor ?? '',
      apartment: address.apartment ?? '',
      notes: combinedNotes,
    },
    items: items.map(item => ({
      productID: item.productID,
      variantID: item.variantID,
      quantity: item.quantity,
    })),
    couponCode:
      couponCode.trim().toUpperCase(),
    paymentMethod: 'cash_on_delivery',
  };
}

function checkoutFailureKey(
  error: unknown,
): CheckoutFailureKey {
  if (!(error instanceof ApiError)) {
    return 'checkout.error.server';
  }

  if (error.status === 401) {
    return 'checkout.error.sessionExpired';
  }

  if (
    error.status === 0 ||
    error.code === 'NETWORK_ERROR'
  ) {
    return 'checkout.error.offline';
  }

  switch (error.code) {
    case 'PRODUCT_UNAVAILABLE':
      return 'checkout.error.productUnavailable';
    case 'VARIANT_UNAVAILABLE':
      return 'checkout.error.variantUnavailable';
    case 'INSUFFICIENT_STOCK':
      return 'checkout.error.insufficientStock';
    case 'INVALID_BRANCH':
      return 'checkout.error.invalidBranch';
    case 'NO_PICKUP_BRANCH':
      return 'checkout.error.noPickupBranch';
    case 'PAYMENT_FAILED':
      return 'checkout.error.payment';
    default:
      return 'checkout.error.rejected';
  }
}

function cartReasonTranslationKey(
  reason: CartValidationReason | undefined,
): string | null {
  switch (reason) {
    case 'product_not_found':
      return 'cart.productRemoved';
    case 'variant_not_found':
      return 'cart.variantRemoved';
    case 'unavailable':
      return 'cart.variantUnavailable';
    case 'insufficient_stock':
      return 'cart.insufficientStock';
    case 'ok':
    case undefined:
      return null;
  }
}

function availableQuantityFrom(
  error: unknown,
): number | null {
  if (
    !(error instanceof ApiError) ||
    error.code !== 'INSUFFICIENT_STOCK'
  ) {
    return null;
  }

  const availableQuantity =
    error.details?.availableQuantity;

  return typeof availableQuantity === 'number' &&
    Number.isInteger(availableQuantity) &&
    availableQuantity >= 0
    ? availableQuantity
    : null;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream25,
  },
  screenLTR: { direction: 'ltr' },
  screenRTL: { direction: 'rtl' },
  content: {
    gap: spacing.large,
    padding: spacing.large,
    paddingBottom: 96,
  },
  validationNotice: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
    padding: spacing.medium,
    borderRadius: radii.medium,
  },
  validationGood: {
    backgroundColor: colors.green12,
  },
  validationWarning: {
    backgroundColor: colors.warning10,
  },
  validationText: {
    ...typography.headline,
    flex: 1,
    textAlign: 'auto',
  },
  validationGoodText: {
    color: colors.labnaGreen,
  },
  validationWarningText: {
    color: colors.warning,
  },
  section: {
    gap: spacing.medium,
    padding: spacing.medium,
    borderRadius: radii.large,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },
  sectionTitle: {
    ...typography.brand,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.labnaBorder,
  },
  emptyAddress: { gap: spacing.small },
  mutedText: {
    ...typography.body,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.medium,
    paddingVertical: spacing.extraSmall,
  },
  addressCopy: {
    flex: 1,
    gap: spacing.extraSmall,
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
  },
  defaultBadge: {
    ...typography.caption,
    overflow: 'hidden',
    paddingHorizontal: spacing.small,
    paddingVertical: spacing.extraSmall,
    borderRadius: 999,
    color: colors.labnaGreen,
    backgroundColor: colors.labnaMint,
  },
  fieldContainer: { gap: spacing.extraSmall },
  textField: {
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
  textFieldError: { borderColor: colors.error },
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
  paymentRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.medium,
  },
  bodyText: {
    ...typography.body,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  hintText: {
    ...typography.caption,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },
  orderLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.medium,
  },
  orderImage: {
    width: 56,
    height: 56,
    overflow: 'hidden',
    borderRadius: 12,
  },
  orderCopy: {
    flex: 1,
    minWidth: 0,
    gap: spacing.extraSmall,
  },
  orderName: {
    ...typography.headline,
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  notesSection: { gap: spacing.small },
  notesField: {
    ...typography.body,
    minHeight: 90,
    padding: spacing.small,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    color: colors.labnaInk,
    backgroundColor: colors.white,
    textAlign: 'auto',
  },
  totals: {
    gap: spacing.small,
    padding: spacing.medium,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },
  summaryHeadline: {
    ...typography.headline,
    color: colors.labnaInk,
  },
  failure: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.small,
    padding: spacing.medium,
    borderRadius: radii.medium,
    backgroundColor: colors.warning10,
  },
  failureText: {
    ...typography.body,
    flex: 1,
    color: colors.warning,
    textAlign: 'auto',
  },
  failureDetailText: {
    ...typography.caption,
    color: colors.warning,
  },
  footer: {
    padding: spacing.medium,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.labnaBorder,
    backgroundColor: colors.white94,
  },
  confirmButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.small,
    paddingHorizontal: spacing.medium,
    borderRadius: radii.medium,
    backgroundColor: colors.labnaGreen,
  },
  confirmButtonPressed: {
    backgroundColor: colors.green82,
    transform: [{ scale: 0.98 }],
  },
  confirmButtonDisabled: { opacity: 0.45 },
  busyContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
  },
  confirmText: {
    ...typography.headline,
    color: colors.white,
  },
});
