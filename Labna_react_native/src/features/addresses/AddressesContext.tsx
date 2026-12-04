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
  addressesApi,
} from '@src/api/addressesApi';

import type {
  CustomerAddress,
  CustomerAddressInput,
} from '@src/api/contracts/auth';

import {
  ApiError,
} from '@src/core/api/ApiError';

import {
  useAuth,
} from '@src/features/auth/AuthContext';

type AddressesPhase =
  | 'idle'
  | 'loading'
  | 'loaded'
  | 'failed';

type AddressMutation =
  | 'save'
  | `delete:${string}`
  | `default:${string}`
  | null;

type AddressesContextValue = {
  phase: AddressesPhase;
  addresses: CustomerAddress[];
  mutation: AddressMutation;
  noticeKey: string | null;
  lastError: ApiError | null;
  load: () => Promise<void>;
  loadIfNeeded: () => Promise<void>;
  add: (
    input: CustomerAddressInput,
  ) => Promise<boolean>;
  update: (
    id: string,
    input: CustomerAddressInput,
  ) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  setDefault: (id: string) => Promise<boolean>;
  clearError: () => void;
  clearNotice: () => void;
};

const AddressesContext =
  createContext<AddressesContextValue | null>(
    null,
  );

export function AddressesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    status: authStatus,
    logout,
    updateAddresses,
  } = useAuth();
  const [phase, setPhase] =
    useState<AddressesPhase>('idle');
  const [addresses, setAddresses] =
    useState<CustomerAddress[]>([]);
  const [mutation, setMutation] =
    useState<AddressMutation>(null);
  const [noticeKey, setNoticeKey] =
    useState<string | null>(null);
  const [lastError, setLastError] =
    useState<ApiError | null>(null);
  const addressesRef =
    useRef<CustomerAddress[]>([]);
  const phaseRef =
    useRef<AddressesPhase>('idle');
  const mutationRef =
    useRef<AddressMutation>(null);
  const loadControllerRef =
    useRef<AbortController | null>(null);

  const setCurrentPhase = useCallback(
    (nextPhase: AddressesPhase) => {
      phaseRef.current = nextPhase;
      setPhase(nextPhase);
    },
    [],
  );

  const setCurrentMutation = useCallback(
    (nextMutation: AddressMutation) => {
      mutationRef.current = nextMutation;
      setMutation(nextMutation);
    },
    [],
  );

  const apply = useCallback(
    (nextAddresses: CustomerAddress[]) => {
      addressesRef.current = nextAddresses;
      setAddresses(nextAddresses);
      updateAddresses(nextAddresses);
      setCurrentPhase('loaded');
    },
    [setCurrentPhase, updateAddresses],
  );

  const handleError = useCallback(
    async (error: unknown) => {
      const mapped = error instanceof ApiError
        ? error
        : new ApiError(
            500,
            'INVALID_RESPONSE',
            'Invalid address response',
          );

      setLastError(mapped);

      if (!addressesRef.current.length) {
        setCurrentPhase('failed');
      } else {
        setCurrentPhase('loaded');
      }

      if (mapped.status === 401) {
        await logout();
      }
    },
    [logout, setCurrentPhase],
  );

  const load = useCallback(async () => {
    loadControllerRef.current?.abort();
    const controller = new AbortController();
    loadControllerRef.current = controller;

    setCurrentPhase('loading');

    setLastError(null);

    try {
      const response =
        await addressesApi.getAll(
          controller.signal,
        );

      if (!controller.signal.aborted) {
        apply(response.data);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        await handleError(error);
      }
    } finally {
      if (
        loadControllerRef.current === controller
      ) {
        loadControllerRef.current = null;
      }
    }
  }, [apply, handleError, setCurrentPhase]);

  const loadIfNeeded = useCallback(
    async () => {
      if (phaseRef.current === 'idle') {
        await load();
      }
    },
    [load],
  );

  const upsert = useCallback(
    (address: CustomerAddress) => {
      const exists = addressesRef.current.some(
        item => item.id === address.id,
      );

      let nextAddresses = exists
        ? addressesRef.current.map(item =>
            item.id === address.id
              ? address
              : item,
          )
        : [...addressesRef.current, address];

      if (address.isDefault) {
        nextAddresses = nextAddresses.map(item =>
          item.id === address.id
            ? item
            : {
                ...item,
                isDefault: false,
              },
        );
      }

      apply(nextAddresses);
    },
    [apply],
  );

  const save = useCallback(
    async (
      input: CustomerAddressInput,
      id?: string,
    ) => {
      if (mutationRef.current) {
        return false;
      }

      setLastError(null);
      setNoticeKey(null);
      setCurrentMutation('save');

      try {
        if (
          !addressesRef.current.length &&
          phaseRef.current !== 'loaded'
        ) {
          await load();

          if (
            (phaseRef.current as AddressesPhase) !==
            'loaded'
          ) {
            return false;
          }
        }

        const response = id
          ? await addressesApi.update(id, input)
          : await addressesApi.create(input);
        upsert(response.data);
        setNoticeKey('addresses.saved');
        return true;
      } catch (error) {
        await handleError(error);
        return false;
      } finally {
        setCurrentMutation(null);
      }
    },
    [
      handleError,
      load,
      setCurrentMutation,
      upsert,
    ],
  );

  const add = useCallback(
    (input: CustomerAddressInput) =>
      save(input),
    [save],
  );

  const update = useCallback(
    (
      id: string,
      input: CustomerAddressInput,
    ) => save(input, id),
    [save],
  );

  const remove = useCallback(
    async (id: string) => {
      if (mutationRef.current) {
        return false;
      }

      setLastError(null);
      setNoticeKey(null);
      setCurrentMutation(`delete:${id}`);

      try {
        const response =
          await addressesApi.remove(id);
        apply(response.data.addresses);
        setNoticeKey('addresses.deleted');
        return true;
      } catch (error) {
        await handleError(error);
        return false;
      } finally {
        setCurrentMutation(null);
      }
    },
    [
      apply,
      handleError,
      setCurrentMutation,
    ],
  );

  const setDefault = useCallback(
    async (id: string) => {
      if (mutationRef.current) {
        return false;
      }

      setLastError(null);
      setNoticeKey(null);
      setCurrentMutation(`default:${id}`);

      try {
        const response =
          await addressesApi.setDefault(id);
        upsert(response.data);
        setNoticeKey(
          'addresses.defaultUpdated',
        );
        return true;
      } catch (error) {
        await handleError(error);
        return false;
      } finally {
        setCurrentMutation(null);
      }
    },
    [handleError, setCurrentMutation, upsert],
  );

  const clearError = useCallback(() => {
    setLastError(null);
  }, []);

  const clearNotice = useCallback(() => {
    setNoticeKey(null);
  }, []);

  useEffect(() => {
    if (authStatus !== 'authenticated') {
      loadControllerRef.current?.abort();
      loadControllerRef.current = null;
      addressesRef.current = [];
      setAddresses([]);
      setCurrentMutation(null);
      setNoticeKey(null);
      setLastError(null);
      setCurrentPhase('idle');
    }
  }, [
    authStatus,
    setCurrentMutation,
    setCurrentPhase,
  ]);

  useEffect(() => {
    return () => {
      loadControllerRef.current?.abort();
    };
  }, []);

  const value = useMemo(
    () => ({
      phase,
      addresses,
      mutation,
      noticeKey,
      lastError,
      load,
      loadIfNeeded,
      add,
      update,
      remove,
      setDefault,
      clearError,
      clearNotice,
    }),
    [
      add,
      addresses,
      clearError,
      clearNotice,
      lastError,
      load,
      loadIfNeeded,
      mutation,
      noticeKey,
      phase,
      remove,
      setDefault,
      update,
    ],
  );

  return (
    <AddressesContext.Provider value={value}>
      {children}
    </AddressesContext.Provider>
  );
}

export function useAddresses():
AddressesContextValue {
  const context = useContext(AddressesContext);

  if (!context) {
    throw new Error(
      'useAddresses must be used inside AddressesProvider',
    );
  }

  return context;
}
