import type {
  OrderStatus,
  PaymentStatus,
} from '@src/api/contracts/orders';

import type {
  PaymentMethod,
} from '@src/api/contracts/checkout';

import type {
  AppLanguage,
} from '@src/i18n';

import {
  ApiError,
} from '@src/core/api/ApiError';

export function orderStatusTranslationKey(
  status: OrderStatus,
): string {
  switch (status) {
    case 'pending':
      return 'checkout.status.pending';
    case 'confirmed':
      return 'checkout.status.confirmed';
    case 'preparing':
      return 'checkout.status.preparing';
    case 'ready':
      return 'checkout.status.ready';
    case 'out_for_delivery':
      return 'checkout.status.outForDelivery';
    case 'completed':
      return 'checkout.status.completed';
    case 'cancelled':
      return 'checkout.status.cancelled';
  }
}

export function paymentMethodTranslationKey(
  method: PaymentMethod,
): string {
  return method === 'cash_on_delivery'
    ? 'checkout.payment.cod'
    : 'checkout.payment.card';
}

export function paymentStatusTranslationKey(
  status: PaymentStatus,
): string {
  switch (status) {
    case 'pending':
      return 'orders.payment.pending';
    case 'paid':
      return 'orders.payment.paid';
    case 'failed':
      return 'orders.payment.failed';
  }
}

export function formatOrderDate(
  value: string,
  language: AppLanguage,
  long = false,
): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  try {
    return new Intl.DateTimeFormat(language, {
      dateStyle: long ? 'long' : 'medium',
      timeStyle: 'short',
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

export function orderErrorTranslationKey(
  error: ApiError | null,
): string {
  if (!error) {
    return 'orders.error.server';
  }

  if (
    error.status === 0 ||
    error.code === 'NETWORK_ERROR'
  ) {
    return 'data.error.offline';
  }

  if (error.status === 401) {
    return 'auth.error.unauthorized';
  }

  if (error.status === 404) {
    return 'orders.error.notFound';
  }

  if (error.code === 'INVALID_BASE_URL') {
    return 'data.error.configuration';
  }

  if (
    error.code === 'INVALID_RESPONSE' ||
    error.code === 'INVALID_DATA'
  ) {
    return 'data.error.invalid';
  }

  return 'orders.error.server';
}

export function cancelErrorTranslationKey(
  error: ApiError | null,
): string {
  if (error?.code === 'ORDER_NOT_CANCELLABLE') {
    return 'orders.cancel.notCancellable';
  }

  if (error?.status === 404) {
    return 'orders.error.notFound';
  }

  if (
    error?.status === 0 ||
    error?.code === 'NETWORK_ERROR'
  ) {
    return 'data.error.offline';
  }

  if (error?.status === 401) {
    return 'auth.error.unauthorized';
  }

  return 'orders.cancel.failed';
}
