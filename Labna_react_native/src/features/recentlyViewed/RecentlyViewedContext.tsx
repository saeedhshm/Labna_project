import AsyncStorage from '@react-native-async-storage/async-storage';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

const RECENTLY_VIEWED_CACHE_KEY =
  'labna.recently-viewed.v1';

const RECENTLY_VIEWED_LIMIT = 20;

type StoredRecentlyViewed = {
  version: 1;
  productIDs: string[];
};

type RecentlyViewedContextValue = {
  productIDs: string[];
  persistenceFailed: boolean;
  isRestoring: boolean;
  record: (productID: string) => void;
  removeAll: () => void;
};

const RecentlyViewedContext =
  createContext<
    RecentlyViewedContextValue | null
  >(null);

type RecentlyViewedProviderProps = {
  children: React.ReactNode;
};

export function RecentlyViewedProvider({
  children,
}: RecentlyViewedProviderProps) {
  const [productIDs, setProductIDsState] =
    useState<string[]>([]);

  const [persistenceFailed,
    setPersistenceFailed] =
    useState(false);

  const [isRestoring, setIsRestoring] =
    useState(true);

  const productIDsRef = useRef<string[]>([]);

  const persistenceQueueRef =
    useRef<Promise<void>>(
      Promise.resolve(),
    );

  const setProductIDs = useCallback(
    (nextProductIDs: string[]) => {
      productIDsRef.current = nextProductIDs;
      setProductIDsState(nextProductIDs);
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;

    async function restore() {
      const restoredProductIDs =
        await readStoredProductIDs();

      if (!cancelled) {
        setProductIDs(
          restoredProductIDs,
        );
        setIsRestoring(false);
      }
    }

    restore();

    return () => {
      cancelled = true;
    };
  }, [setProductIDs]);

  const persist = useCallback(
    (nextProductIDs: string[]) => {
      persistenceQueueRef.current =
        persistenceQueueRef.current.then(
          async () => {
            try {
              const storedValue:
              StoredRecentlyViewed = {
                version: 1,
                productIDs: nextProductIDs,
              };

              await AsyncStorage.setItem(
                RECENTLY_VIEWED_CACHE_KEY,
                JSON.stringify(storedValue),
              );

              setPersistenceFailed(false);
            } catch {
              setPersistenceFailed(true);
            }
          },
        );

      return persistenceQueueRef.current;
    },
    [],
  );

  const record = useCallback(
    (productID: string) => {
      if (!productID) {
        return;
      }

      const nextProductIDs = [
        productID,
        ...productIDsRef.current.filter(
          id => id !== productID,
        ),
      ].slice(0, RECENTLY_VIEWED_LIMIT);

      setProductIDs(nextProductIDs);
      persist(nextProductIDs).catch(
        () => undefined,
      );
    },
    [persist, setProductIDs],
  );

  const removeAll = useCallback(() => {
    setProductIDs([]);
    persist([]).catch(() => undefined);
  }, [persist, setProductIDs]);

  const value = useMemo(
    () => ({
      productIDs,
      persistenceFailed,
      isRestoring,
      record,
      removeAll,
    }),
    [
      persistenceFailed,
      isRestoring,
      productIDs,
      record,
      removeAll,
    ],
  );

  return (
    <RecentlyViewedContext.Provider
      value={value}
    >
      {children}
    </RecentlyViewedContext.Provider>
  );
}

export function useRecentlyViewed():
RecentlyViewedContextValue {
  const context = useContext(
    RecentlyViewedContext,
  );

  if (!context) {
    throw new Error(
      'useRecentlyViewed must be used inside RecentlyViewedProvider',
    );
  }

  return context;
}

async function readStoredProductIDs():
Promise<string[]> {
  try {
    const storedValue =
      await AsyncStorage.getItem(
        RECENTLY_VIEWED_CACHE_KEY,
      );

    if (!storedValue) {
      return [];
    }

    const parsedValue =
      JSON.parse(
        storedValue,
      ) as Partial<StoredRecentlyViewed>;

    if (
      parsedValue.version !== 1 ||
      !Array.isArray(
        parsedValue.productIDs,
      )
    ) {
      return [];
    }

    return parsedValue.productIDs
      .filter(
        (productID):
        productID is string =>
          typeof productID === 'string' &&
          Boolean(productID),
      )
      .filter(
        (productID, index, values) =>
          values.indexOf(productID) ===
          index,
      )
      .slice(0, RECENTLY_VIEWED_LIMIT);
  } catch {
    return [];
  }
}
