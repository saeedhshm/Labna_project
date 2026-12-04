import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import {
  AppState,
} from 'react-native';

import CookieManager from '@preeternal/react-native-cookie-manager';

import { authApi } from '@src/api/authApi';
import {
  API_BASE_URL,
} from '@src/api/api';
import type {
  AuthResponse,
  Customer,
  CustomerAddress,
  ChangePasswordRequest,
  LoginRequest,
  RegisterRequest,
  UpdateProfileRequest,
} from '@src/api/contracts/auth';
import { ApiError } from '@src/core/api/ApiError';
import {
  clearAccessToken,
  getAccessToken,
  hasUsableAccessToken,
  setAccessToken,
} from '@src/core/api/accessToken';
import {
  setRefreshSessionHandler,
} from '@src/core/api/apiClient';
import {
  getAuthSession,
  removeAuthSession,
  saveAuthSession,
  type StoredAuthSession,
} from '@src/core/storage/authTokenStorage';

const REFRESH_COOKIE_NAME =
  'labna_customer_refresh';
const REFRESH_COOKIE_PATH =
  '/api/v1/customer/auth';
const REFRESH_URL =
  `${API_BASE_URL}/customer/auth/refresh`;

export type AuthStatus =
  | 'loading'
  | 'authenticated'
  | 'unauthenticated'
  | 'error';

type AuthContextValue = {
  status: AuthStatus;
  customer: Customer | null;
  sessionError: ApiError | null;
  lastError: ApiError | null;
  isLoading: boolean;
  login: (input: LoginRequest) => Promise<void>;
  register: (input: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  retrySession: () => Promise<void>;
  refreshCustomer: () => Promise<void>;
  updateProfile: (
    input: UpdateProfileRequest,
  ) => Promise<boolean>;
  changePassword: (
    input: ChangePasswordRequest,
  ) => Promise<boolean>;
  updateAddresses: (
    addresses: CustomerAddress[],
  ) => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function sessionRestoreError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  return new ApiError(
    0,
    'SESSION_RESTORE_FAILED',
    'Unable to restore the saved session',
  );
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [sessionError, setSessionError] = useState<ApiError | null>(null);
  const [lastError, setLastError] =
    useState<ApiError | null>(null);
  const [isLoading, setIsLoading] =
    useState(false);
  const sessionRef =
    useRef<StoredAuthSession | null>(null);
  const refreshTaskRef =
    useRef<Promise<void> | null>(null);

  const clearLocalSession = useCallback(async () => {
    clearAccessToken();
    sessionRef.current = null;

    try {
      await removeAuthSession();
    } finally {
      CookieManager.clearByName(
        REFRESH_URL,
        REFRESH_COOKIE_NAME,
      ).catch(() => undefined);
      setCustomer(null);
      setSessionError(null);
      setLastError(null);
      setStatus('unauthenticated');
    }
  }, []);

  const persistSession = useCallback(
    async (
      response: AuthResponse,
      refreshToken: string,
    ) => {
      const session: StoredAuthSession = {
        version: 2,
        accessToken: response.accessToken,
        accessTokenExpiresAt:
          Date.now() + response.expiresIn * 1000,
        refreshToken,
        customer: response.customer,
      };

      await saveAuthSession(session);
      sessionRef.current = session;
      setAccessToken(
        session.accessToken,
        session.accessTokenExpiresAt,
      );
      setCustomer(session.customer);
      setSessionError(null);
      setLastError(null);
      setStatus('authenticated');
    },
    [],
  );

  const applySession = useCallback(
    async (response: AuthResponse) => {
      const refreshToken =
        await readRefreshToken();

      if (!refreshToken) {
        throw new ApiError(
          500,
          'INVALID_AUTH_RESPONSE',
          'The server did not issue a refresh session',
        );
      }

      await persistSession(
        response,
        refreshToken,
      );
    },
    [persistSession],
  );

  const refreshSession = useCallback(async () => {
    if (refreshTaskRef.current) {
      return refreshTaskRef.current;
    }

    const previous = sessionRef.current;

    if (!previous) {
      throw new ApiError(
        401,
        'UNAUTHORIZED',
        'No refresh session is available',
      );
    }

    const task = (async () => {
      try {
        await installRefreshToken(
          previous.refreshToken,
        );

        const response = await authApi.refresh();
        const rotatedRefreshToken =
          await readRefreshToken();

        if (!rotatedRefreshToken) {
          throw new ApiError(
            500,
            'INVALID_AUTH_RESPONSE',
            'The server did not rotate the refresh session',
          );
        }

        await persistSession(
          response.data,
          rotatedRefreshToken,
        );
      } catch (error) {
        if (
          error instanceof ApiError &&
          error.status === 401
        ) {
          await clearLocalSession();
        }

        throw error;
      }
    })();

    refreshTaskRef.current = task;

    try {
      await task;
    } finally {
      if (refreshTaskRef.current === task) {
        refreshTaskRef.current = null;
      }
    }
  }, [clearLocalSession, persistSession]);

  const persistCustomer = useCallback(
    (nextCustomer: Customer) => {
      const current = sessionRef.current;

      if (!current) {
        return;
      }

      const updated = {
        ...current,
        customer: nextCustomer,
      };

      sessionRef.current = updated;
      saveAuthSession(updated).catch(
        () => undefined,
      );
    },
    [],
  );

  const restoreSession = useCallback(async (signal?: AbortSignal) => {
    setStatus('loading');
    setSessionError(null);

    try {
      const savedSession = await getAuthSession();

      if (signal?.aborted) {
        return;
      }

      if (!savedSession) {
        clearAccessToken();
        sessionRef.current = null;
        setCustomer(null);
        setStatus('unauthenticated');
        return;
      }

      sessionRef.current = savedSession;
      setAccessToken(
        savedSession.accessToken,
        savedSession.accessTokenExpiresAt,
      );
      setCustomer(savedSession.customer);

      if (!hasUsableAccessToken()) {
        await refreshSession();
      }

      const response =
        await authApi.getCurrentCustomer(signal);

      if (signal?.aborted) {
        return;
      }

      setCustomer(response.data);
      persistCustomer(response.data);
      setStatus('authenticated');
    } catch (error) {
      if (signal?.aborted) {
        return;
      }

      if (error instanceof ApiError && error.status === 401) {
        await clearLocalSession();
        return;
      }

      if (sessionRef.current) {
        // Match iOS: a transport/server failure does not invalidate the 30-day
        // refresh session, so the cached customer remains usable offline.
        setCustomer(sessionRef.current.customer);
        setStatus('authenticated');
      } else {
        setCustomer(null);
        setSessionError(sessionRestoreError(error));
        setStatus('error');
      }
    }
  }, [
    clearLocalSession,
    persistCustomer,
    refreshSession,
  ]);

  useEffect(() => {
    const controller = new AbortController();
    restoreSession(controller.signal).catch(error => {
      if (controller.signal.aborted) {
        return;
      }

      setCustomer(null);
      setSessionError(sessionRestoreError(error));
      setStatus('error');
    });

    return () => controller.abort();
  }, [restoreSession]);

  useEffect(() => {
    setRefreshSessionHandler(refreshSession);

    return () => {
      setRefreshSessionHandler(null);
    };
  }, [refreshSession]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      nextState => {
        if (
          nextState === 'active' &&
          sessionRef.current &&
          !hasUsableAccessToken()
        ) {
          refreshSession().catch(
            () => undefined,
          );
        }
      },
    );

    return () => subscription.remove();
  }, [refreshSession]);

  const login = useCallback(async (input: LoginRequest) => {
    setIsLoading(true);
    setLastError(null);

    try {
      const response = await authApi.login({
        email: input.email.trim().toLowerCase(),
        password: input.password,
      });

      await applySession(response.data);
    } catch (error) {
      setLastError(authOperationError(error));
    } finally {
      setIsLoading(false);
    }
  }, [applySession]);

  const register = useCallback(async (input: RegisterRequest) => {
    setIsLoading(true);
    setLastError(null);

    try {
      const response = await authApi.register({
        name: input.name.trim(),
        phoneNumber: input.phoneNumber.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
      });

      await applySession(response.data);
    } catch (error) {
      setLastError(authOperationError(error));
    } finally {
      setIsLoading(false);
    }
  }, [applySession]);

  const refreshCustomer = useCallback(async () => {
    if (!getAccessToken()) {
      return;
    }

    setIsLoading(true);
    setLastError(null);

    try {
      const response =
        await authApi.getCurrentCustomer();
      setCustomer(response.data);
      persistCustomer(response.data);
      setStatus('authenticated');
    } catch (error) {
      const mappedError =
        authOperationError(error);

      if (
        error instanceof ApiError &&
        error.status === 401
      ) {
        await clearLocalSession();
        setLastError(mappedError);
      } else {
        setLastError(mappedError);
      }
    } finally {
      setIsLoading(false);
    }
  }, [clearLocalSession, persistCustomer]);

  const logout = useCallback(async () => {
    setIsLoading(true);

    try {
      const current = sessionRef.current;

      if (current) {
        await installRefreshToken(
          current.refreshToken,
        );
      }

      await authApi.logout();
    } catch {
      // Local logout must still succeed if the server is unavailable or the
      // short-lived access token has already expired.
    } finally {
      await clearLocalSession();
      setIsLoading(false);
    }
  }, [clearLocalSession]);

  const updateProfile = useCallback(
    async (input: UpdateProfileRequest) => {
      setIsLoading(true);
      setLastError(null);

      try {
        const response = await authApi.updateProfile({
          name: input.name.trim(),
          phoneNumber: input.phoneNumber.trim(),
          email: input.email.trim().toLowerCase(),
        });

        setCustomer(response.data);
        persistCustomer(response.data);
        setStatus('authenticated');
        return true;
      } catch (error) {
        const mappedError = authOperationError(error);

        if (
          error instanceof ApiError &&
          error.status === 401
        ) {
          await clearLocalSession();
        }

        setLastError(mappedError);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [clearLocalSession, persistCustomer],
  );

  const changePassword = useCallback(
    async (input: ChangePasswordRequest) => {
      setIsLoading(true);
      setLastError(null);

      try {
        await authApi.changePassword(input);

        // The API revokes every customer session after changing the password.
        await clearLocalSession();
        return true;
      } catch (error) {
        const mappedError = authOperationError(error);

        if (
          error instanceof ApiError &&
          error.status === 401 &&
          error.code !== 'INVALID_CURRENT_PASSWORD'
        ) {
          await clearLocalSession();
        }

        setLastError(mappedError);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [clearLocalSession],
  );

  const retrySession = useCallback(() => restoreSession(), [restoreSession]);

  const updateAddresses = useCallback(
    (addresses: CustomerAddress[]) => {
      setCustomer(current => {
        if (!current) {
          return current;
        }

        const updated = {
          ...current,
          addresses,
        };

        persistCustomer(updated);
        return updated;
      });
    },
    [persistCustomer],
  );

  const value = useMemo<AuthContextValue>(() => ({
    status,
    customer,
    sessionError,
    lastError,
    isLoading,
    login,
    register,
    logout,
    retrySession,
    refreshCustomer,
    updateProfile,
    changePassword,
    updateAddresses,
  }), [
    status,
    customer,
    sessionError,
    lastError,
    isLoading,
    login,
    register,
    logout,
    retrySession,
    refreshCustomer,
    updateProfile,
    changePassword,
    updateAddresses,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function authOperationError(
  error: unknown,
): ApiError {
  return error instanceof ApiError
    ? error
    : new ApiError(
        500,
        'AUTH_OPERATION_FAILED',
        'The authentication operation failed',
      );
}

async function readRefreshToken():
Promise<string | null> {
  const cookies = await CookieManager.get(
    REFRESH_URL,
  );
  const refreshToken =
    cookies[REFRESH_COOKIE_NAME]?.value ?? null;

  if (refreshToken) {
    await CookieManager.clearByName(
      REFRESH_URL,
      REFRESH_COOKIE_NAME,
    );
  }

  return refreshToken;
}

async function installRefreshToken(
  refreshToken: string,
): Promise<void> {
  const url = new URL(REFRESH_URL);

  await CookieManager.set(REFRESH_URL, {
    name: REFRESH_COOKIE_NAME,
    value: refreshToken,
    domain: url.hostname,
    path: REFRESH_COOKIE_PATH,
    secure: url.protocol === 'https:',
    httpOnly: true,
    sameSite: 'strict',
  });
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
