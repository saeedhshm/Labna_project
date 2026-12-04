import type {
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';

import {
  clearAccessToken,
  setAccessToken,
} from '../src/core/api/accessToken';
import {
  request,
  setRefreshSessionHandler,
} from '../src/core/api/apiClient';

function success<T>(
  config: InternalAxiosRequestConfig,
  data: T,
): AxiosResponse<T> {
  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  };
}

function unauthorized(
  config: InternalAxiosRequestConfig,
): Promise<never> {
  return Promise.reject({
    name: 'AxiosError',
    message: 'Unauthorized',
    isAxiosError: true,
    config,
    response: {
      data: {
        error: {
          code: 'UNAUTHORIZED',
          message: 'Unauthorized',
        },
      },
      status: 401,
      statusText: 'Unauthorized',
      headers: {},
      config,
    },
    toJSON: () => ({}),
  });
}

describe('authenticated API client', () => {
  afterEach(() => {
    setRefreshSessionHandler(null);
    clearAccessToken();
  });

  it('refreshes an expiring token before sending a request', async () => {
    setAccessToken('expired-token', Date.now());
    const refresh = jest.fn(async () => {
      setAccessToken(
        'fresh-token',
        Date.now() + 60_000,
      );
    });
    setRefreshSessionHandler(refresh);

    const adapter = jest.fn(async config => {
      expect(config.headers.get('Authorization'))
        .toBe('Bearer fresh-token');
      return success(config, { ok: true });
    });

    await expect(request({
      url: '/protected',
      adapter,
    })).resolves.toEqual({ ok: true });
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it('refreshes and retries once after a 401 response', async () => {
    setAccessToken(
      'current-token',
      Date.now() + 60_000,
    );
    const refresh = jest.fn(async () => {
      setAccessToken(
        'rotated-token',
        Date.now() + 60_000,
      );
    });
    setRefreshSessionHandler(refresh);
    let attempts = 0;

    const adapter = jest.fn((config) => {
      attempts += 1;

      if (attempts === 1) {
        return unauthorized(config);
      }

      expect(config.headers.get('Authorization'))
        .toBe('Bearer rotated-token');
      return Promise.resolve(success(config, {
        retried: true,
      }));
    });

    await expect(request({
      url: '/protected',
      adapter,
    })).resolves.toEqual({ retried: true });
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(adapter).toHaveBeenCalledTimes(2);
  });

  it('does not refresh or retry a network failure', async () => {
    setAccessToken(
      'current-token',
      Date.now() + 60_000,
    );
    const refresh = jest.fn(() => Promise.resolve());
    setRefreshSessionHandler(refresh);
    const adapter = (
      config: AxiosRequestConfig,
    ) => Promise.reject({
      name: 'AxiosError',
      message: 'Network Error',
      isAxiosError: true,
      config,
      toJSON: () => ({}),
    });

    await expect(request({
      url: '/protected',
      adapter,
    })).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
    expect(refresh).not.toHaveBeenCalled();
  });
});
