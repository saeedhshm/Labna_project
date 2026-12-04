import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  cartApi,
} from '@src/api/cartApi';

import type {
  CartValidationItem,
  CartValidationResponse,
} from '@src/api/contracts/cart';

import {
  ApiError,
} from '@src/core/api/ApiError';

import {
  cartLineID,
  useCart,
} from './CartContext';

type ValidationPhase =
  | 'idle'
  | 'validating'
  | 'validated'
  | 'failed';

type CartValidationContextValue = {
  phase: ValidationPhase;
  isValidating: boolean;
  isServerValidated: boolean;
  isCheckoutReady: boolean;
  subtotalMinor: number | null;
  currencyCode: string | null;
  blockingItems: CartValidationItem[];
  lastErrorIsOffline: boolean;
  verdictFor: (
    productID: string,
    variantID: string,
  ) => CartValidationItem | null;
  validate: () => Promise<boolean>;
  reset: () => void;
};

const CartValidationContext =
  createContext<
    CartValidationContextValue | null
  >(null);

type CartValidationProviderProps = {
  children: React.ReactNode;
};

type InFlightValidation = {
  key: string;
  controller: AbortController;
  promise: Promise<boolean>;
};

export function CartValidationProvider({
  children,
}: CartValidationProviderProps) {
  const { items } = useCart();

  const [phase, setPhase] =
    useState<ValidationPhase>('idle');

  const [storedResult, setStoredResult] =
    useState<CartValidationResponse | null>(
      null,
    );

  const [validatedKey, setValidatedKey] =
    useState<string | null>(null);

  const [lastErrorIsOffline,
    setLastErrorIsOffline] =
    useState(false);

  const inFlightRef =
    useRef<InFlightValidation | null>(
      null,
    );

  useEffect(() => {
    return () => {
      inFlightRef.current?.controller.abort();
    };
  }, []);

  const contentKey = useMemo(
    () =>
      JSON.stringify(
        items
          .filter(item => item.quantity > 0)
          .map(item => [
            item.productID,
            item.variantID,
            item.quantity,
          ]),
      ),
    [items],
  );

  const isServerValidated =
    phase === 'validated' &&
    validatedKey === contentKey &&
    storedResult !== null;

  const result = isServerValidated
    ? storedResult
    : null;

  const reset = useCallback(() => {
    inFlightRef.current?.controller.abort();
    inFlightRef.current = null;
    setPhase('idle');
    setStoredResult(null);
    setValidatedKey(null);
    setLastErrorIsOffline(false);
  }, []);

  const validate = useCallback(
    async () => {
      const requestItems = items.filter(
        item => item.quantity > 0,
      );

      if (!requestItems.length) {
        reset();
        return false;
      }

      if (
        phase === 'validated' &&
        validatedKey === contentKey &&
        storedResult
      ) {
        return (
          storedResult.valid &&
          storedResult.items.every(
            item => item.valid,
          )
        );
      }

      const existingRequest =
        inFlightRef.current;

      if (
        existingRequest?.key === contentKey
      ) {
        return existingRequest.promise;
      }

      existingRequest?.controller.abort();

      const controller =
        new AbortController();

      setPhase('validating');
      setStoredResult(null);
      setValidatedKey(null);
      setLastErrorIsOffline(false);

      const promise = cartApi
        .validate(
          {
            items: requestItems.map(item => ({
              productID: item.productID,
              variantID: item.variantID,
              quantity: item.quantity,
            })),
          },
          controller.signal,
        )
        .then(response => {
          if (
            controller.signal.aborted ||
            inFlightRef.current?.key !==
              contentKey
          ) {
            return false;
          }

          setStoredResult(response.data);
          setValidatedKey(contentKey);
          setPhase('validated');

          return (
            response.data.valid &&
            response.data.items.every(
              item => item.valid,
            )
          );
        })
        .catch(error => {
          if (controller.signal.aborted) {
            return false;
          }

          setStoredResult(null);
          setValidatedKey(null);
          setLastErrorIsOffline(
            isOfflineError(error),
          );
          setPhase('failed');

          return false;
        })
        .finally(() => {
          if (
            inFlightRef.current?.key ===
            contentKey
          ) {
            inFlightRef.current = null;
          }
        });

      inFlightRef.current = {
        key: contentKey,
        controller,
        promise,
      };

      return promise;
    },
    [
      contentKey,
      items,
      phase,
      reset,
      storedResult,
      validatedKey,
    ],
  );

  const verdicts = useMemo(() => {
    if (!result) {
      return new Map<
        string,
        CartValidationItem
      >();
    }

    return new Map(
      result.items.map(item => [
        cartLineID(
          item.productID,
          item.variantID,
        ),
        item,
      ] as const),
    );
  }, [result]);

  const verdictFor = useCallback(
    (
      productID: string,
      variantID: string,
    ) =>
      verdicts.get(
        cartLineID(productID, variantID),
      ) ?? null,
    [verdicts],
  );

  const blockingItems = useMemo(
    () =>
      result?.items.filter(
        item => !item.valid,
      ) ?? [],
    [result],
  );

  const isCheckoutReady = Boolean(
    result?.valid &&
    blockingItems.length === 0,
  );

  const value = useMemo(
    () => ({
      phase,
      isValidating:
        phase === 'validating',
      isServerValidated,
      isCheckoutReady,
      subtotalMinor:
        result?.subtotalMinor ?? null,
      currencyCode:
        result?.currencyCode ?? null,
      blockingItems,
      lastErrorIsOffline,
      verdictFor,
      validate,
      reset,
    }),
    [
      blockingItems,
      isCheckoutReady,
      isServerValidated,
      lastErrorIsOffline,
      phase,
      reset,
      result?.currencyCode,
      result?.subtotalMinor,
      validate,
      verdictFor,
    ],
  );

  return (
    <CartValidationContext.Provider
      value={value}
    >
      {children}
    </CartValidationContext.Provider>
  );
}

export function useCartValidation():
CartValidationContextValue {
  const context = useContext(
    CartValidationContext,
  );

  if (!context) {
    throw new Error(
      'useCartValidation must be used inside CartValidationProvider',
    );
  }

  return context;
}

function isOfflineError(
  error: unknown,
): boolean {
  return (
    error instanceof ApiError &&
    (
      error.status === 0 ||
      error.code === 'NETWORK_ERROR'
    )
  );
}
