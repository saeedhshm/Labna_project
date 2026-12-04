import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type {
  Order,
} from '@src/api/contracts/orders';

import {
  ordersApi,
} from '@src/api/ordersApi';

import {
  ApiError,
} from '@src/core/api/ApiError';

import {
  useAuth,
} from '@src/features/auth/AuthContext';

type OrdersPhase =
  | 'idle'
  | 'loading'
  | 'loaded'
  | 'loadingMore'
  | 'failed';

type OrdersContextValue = {
  phase: OrdersPhase;
  orders: Order[];
  nextCursor: string | null;
  lastError: ApiError | null;
  details: Record<string, Order>;
  detailLoading: Record<string, boolean>;
  detailErrors: Record<string, ApiError | null>;
  cancellingOrderId: string | null;
  cancelError: ApiError | null;
  load: () => Promise<boolean>;
  loadIfNeeded: () => Promise<boolean>;
  loadMore: () => Promise<boolean>;
  loadDetail: (
    id: string,
    forceRefresh?: boolean,
  ) => Promise<Order | null>;
  cancel: (id: string) => Promise<Order | null>;
  clearCancelError: () => void;
};

const OrdersContext =
  createContext<OrdersContextValue | null>(null);

export function OrdersProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    status: authStatus,
    logout,
  } = useAuth();
  const [phase, setPhase] =
    useState<OrdersPhase>('idle');
  const [orders, setOrders] =
    useState<Order[]>([]);
  const [nextCursor, setNextCursor] =
    useState<string | null>(null);
  const [lastError, setLastError] =
    useState<ApiError | null>(null);
  const [details, setDetails] = useState<
    Record<string, Order>
  >({});
  const [detailLoading, setDetailLoading] =
    useState<Record<string, boolean>>({});
  const [detailErrors, setDetailErrors] =
    useState<Record<string, ApiError | null>>({});
  const [cancellingOrderId, setCancellingOrderId] =
    useState<string | null>(null);
  const [cancelError, setCancelError] =
    useState<ApiError | null>(null);

  const phaseRef = useRef<OrdersPhase>('idle');
  const ordersRef = useRef<Order[]>([]);
  const detailsRef = useRef<Record<string, Order>>({});
  const nextCursorRef = useRef<string | null>(null);
  const listControllerRef =
    useRef<AbortController | null>(null);
  const detailControllersRef = useRef(
    new Map<string, AbortController>(),
  );
  const cancellingRef = useRef<string | null>(null);

  const setCurrentPhase = useCallback(
    (nextPhase: OrdersPhase) => {
      phaseRef.current = nextPhase;
      setPhase(nextPhase);
    },
    [],
  );

  const applyOrders = useCallback(
    (
      nextOrders: Order[],
      cursor: string | null,
    ) => {
      ordersRef.current = nextOrders;
      nextCursorRef.current = cursor;
      setOrders(nextOrders);
      setNextCursor(cursor);
      setLastError(null);
      setCurrentPhase('loaded');
    },
    [setCurrentPhase],
  );

  const endExpiredSession = useCallback(
    async (error: unknown) => {
      if (
        error instanceof ApiError &&
        error.status === 401
      ) {
        await logout();
      }
    },
    [logout],
  );

  const load = useCallback(async () => {
    listControllerRef.current?.abort();
    const controller = new AbortController();
    listControllerRef.current = controller;
    setCurrentPhase('loading');
    setLastError(null);

    try {
      const response = await ordersApi.getMyOrders(
        { limit: 20 },
        controller.signal,
      );

      if (controller.signal.aborted) {
        return false;
      }

      applyOrders(
        response.data,
        response.meta.nextCursor,
      );
      return true;
    } catch (error) {
      if (controller.signal.aborted) {
        return false;
      }

      const mapped = orderApiError(error);
      setLastError(mapped);
      setCurrentPhase(
        ordersRef.current.length
          ? 'loaded'
          : 'failed',
      );
      await endExpiredSession(error);
      return false;
    } finally {
      if (listControllerRef.current === controller) {
        listControllerRef.current = null;
      }
    }
  }, [
    applyOrders,
    endExpiredSession,
    setCurrentPhase,
  ]);

  const loadIfNeeded = useCallback(async () => {
    if (phaseRef.current !== 'idle') {
      return phaseRef.current === 'loaded';
    }

    return load();
  }, [load]);

  const loadMore = useCallback(async () => {
    const cursor = nextCursorRef.current;

    if (
      !cursor ||
      phaseRef.current === 'loadingMore'
    ) {
      return false;
    }

    setCurrentPhase('loadingMore');
    setLastError(null);

    try {
      const response = await ordersApi.getMyOrders({
        cursor,
        limit: 20,
      });
      const knownIds = new Set(
        ordersRef.current.map(order => order.id),
      );
      const appended = response.data.filter(
        order => !knownIds.has(order.id),
      );

      applyOrders(
        [...ordersRef.current, ...appended],
        response.meta.nextCursor,
      );
      return true;
    } catch (error) {
      const mapped = orderApiError(error);
      setLastError(mapped);
      setCurrentPhase('loaded');
      await endExpiredSession(error);
      return false;
    }
  }, [
    applyOrders,
    endExpiredSession,
    setCurrentPhase,
  ]);

  const applyDetail = useCallback(
    (requestedId: string, order: Order) => {
      const nextDetails = {
        ...detailsRef.current,
        [requestedId]: order,
        [order.id]: order,
      };
      detailsRef.current = nextDetails;
      setDetails(nextDetails);
      setDetailErrors(current => ({
        ...current,
        [requestedId]: null,
      }));

      const nextOrders = ordersRef.current.map(
        currentOrder =>
          currentOrder.id === order.id
            ? order
            : currentOrder,
      );

      if (
        nextOrders.some(
          (orderItem, index) =>
            orderItem !== ordersRef.current[index],
        )
      ) {
        ordersRef.current = nextOrders;
        setOrders(nextOrders);
      }
    },
    [],
  );

  const loadDetail = useCallback(
    async (
      id: string,
      forceRefresh = false,
    ) => {
      if (!forceRefresh && detailsRef.current[id]) {
        return detailsRef.current[id];
      }

      detailControllersRef.current.get(id)?.abort();
      const controller = new AbortController();
      detailControllersRef.current.set(id, controller);
      setDetailLoading(current => ({
        ...current,
        [id]: true,
      }));
      setDetailErrors(current => ({
        ...current,
        [id]: null,
      }));

      try {
        const response = await ordersApi.getMyOrder(
          id,
          controller.signal,
        );

        if (controller.signal.aborted) {
          return null;
        }

        applyDetail(id, response.data);
        return response.data;
      } catch (error) {
        if (controller.signal.aborted) {
          return null;
        }

        const mapped = orderApiError(error);
        setDetailErrors(current => ({
          ...current,
          [id]: mapped,
        }));
        await endExpiredSession(error);
        return null;
      } finally {
        if (
          detailControllersRef.current.get(id) ===
          controller
        ) {
          detailControllersRef.current.delete(id);
          setDetailLoading(current => ({
            ...current,
            [id]: false,
          }));
        }
      }
    },
    [applyDetail, endExpiredSession],
  );

  const cancel = useCallback(
    async (id: string) => {
      if (cancellingRef.current) {
        return null;
      }

      cancellingRef.current = id;
      setCancellingOrderId(id);
      setCancelError(null);

      try {
        const response =
          await ordersApi.cancelMyOrder(id);
        applyDetail(id, response.data);

        // Re-read the server record so its status history remains authoritative.
        return await loadDetail(id, true);
      } catch (error) {
        const mapped = orderApiError(error);
        setCancelError(mapped);

        if (
          mapped.code === 'ORDER_NOT_CANCELLABLE'
        ) {
          await loadDetail(id, true);
        }

        await endExpiredSession(error);
        return null;
      } finally {
        cancellingRef.current = null;
        setCancellingOrderId(null);
      }
    },
    [applyDetail, endExpiredSession, loadDetail],
  );

  const clearCancelError = useCallback(() => {
    setCancelError(null);
  }, []);

  useEffect(() => {
    if (authStatus === 'authenticated') {
      return;
    }

    listControllerRef.current?.abort();
    listControllerRef.current = null;
    detailControllersRef.current.forEach(
      controller => controller.abort(),
    );
    detailControllersRef.current.clear();
    ordersRef.current = [];
    detailsRef.current = {};
    nextCursorRef.current = null;
    cancellingRef.current = null;
    setOrders([]);
    setNextCursor(null);
    setLastError(null);
    setDetails({});
    setDetailLoading({});
    setDetailErrors({});
    setCancellingOrderId(null);
    setCancelError(null);
    setCurrentPhase('idle');
  }, [authStatus, setCurrentPhase]);

  useEffect(() => {
    const detailControllers =
      detailControllersRef.current;

    return () => {
      listControllerRef.current?.abort();
      detailControllers.forEach(
        controller => controller.abort(),
      );
    };
  }, []);

  const value = useMemo<OrdersContextValue>(
    () => ({
      phase,
      orders,
      nextCursor,
      lastError,
      details,
      detailLoading,
      detailErrors,
      cancellingOrderId,
      cancelError,
      load,
      loadIfNeeded,
      loadMore,
      loadDetail,
      cancel,
      clearCancelError,
    }),
    [
      cancel,
      cancelError,
      cancellingOrderId,
      clearCancelError,
      detailErrors,
      detailLoading,
      details,
      lastError,
      load,
      loadDetail,
      loadIfNeeded,
      loadMore,
      nextCursor,
      orders,
      phase,
    ],
  );

  return (
    <OrdersContext.Provider value={value}>
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders(): OrdersContextValue {
  const context = useContext(OrdersContext);

  if (!context) {
    throw new Error(
      'useOrders must be used inside OrdersProvider',
    );
  }

  return context;
}

function orderApiError(error: unknown): ApiError {
  return error instanceof ApiError
    ? error
    : new ApiError(
        500,
        'ORDERS_OPERATION_FAILED',
        'The orders operation failed',
      );
}
