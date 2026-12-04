import axios, {AxiosError, AxiosRequestConfig} from "axios";
import { API_BASE_URL, API_TIMEOUT_MS } from "@src/api/api";
import { ApiError } from "./ApiError";
import {
  getAccessToken,
  hasUsableAccessToken,
} from "./accessToken";

export type LabnaRequestConfig =
  AxiosRequestConfig & {
    skipAuth?: boolean;
    skipAuthRefresh?: boolean;
    authRetry?: boolean;
  };

let refreshSessionHandler:
  (() => Promise<void>) | null = null;

export function setRefreshSessionHandler(
  handler: (() => Promise<void>) | null,
): void {
  refreshSessionHandler = handler;
}

export const apiClient = axios.create({
    baseURL:API_BASE_URL,
    timeout: API_TIMEOUT_MS,
    headers:{
        Accept:"application/json",
        'Content-Type':'application/json'
    }
})

// Interceptor will run before every request (Middleware before requests)
apiClient.interceptors.request.use(async (config)=>{

    const authConfig = (
      config as typeof config & {
        skipAuth?: boolean;
        skipAuthRefresh?: boolean;
      }
    );

    if (
      !authConfig.skipAuth &&
      !authConfig.skipAuthRefresh &&
      getAccessToken() &&
      !hasUsableAccessToken() &&
      refreshSessionHandler
    ) {
      await refreshSessionHandler();
    }

    const token = getAccessToken()

    if(authConfig.skipAuth){
        config.headers.delete('Authorization')
    }else if(token){
        config.headers.set('Authorization', `Bearer ${token}`);
    }else{
        config.headers.delete('Authorization')
    }

    return config
})

// Interceptor will run after every response (Middleware after responses)
apiClient.interceptors.response.use(
    (response)=> response,
    async (error:AxiosError)=>{
        const config = error.config as
          | (AxiosRequestConfig & {
              skipAuth?: boolean;
              skipAuthRefresh?: boolean;
              authRetry?: boolean;
            })
          | undefined;

        if (
          error.response?.status === 401 &&
          config &&
          !config.skipAuth &&
          !config.skipAuthRefresh &&
          !config.authRetry &&
          refreshSessionHandler
        ) {
          config.authRetry = true;

          try {
            await refreshSessionHandler();
            return await apiClient.request(config);
          } catch (refreshError) {
            return Promise.reject(
              refreshError instanceof ApiError
                ? refreshError
                : toApiError(error),
            );
          }
        }

        // Error handling
        return Promise.reject(toApiError(error));
    }
)

function toApiError(error: AxiosError): ApiError {
  const body = error.response?.data as
    | {
        error?: {
          code?: string;
          message?: string;
          details?: Record<string, unknown>;
        };
      }
    | undefined;

  const status = error.response?.status ?? 0;
  const code = body?.error?.code ??
    (status === 0
      ? 'NETWORK_ERROR'
      : 'UNKNOWN_ERROR');
  const message = body?.error?.message ??
    (status === 0
      ? 'Unable to connect to the server'
      : `Request failed with status ${status}`);

  return new ApiError(
    status,
    code,
    message,
    body?.error?.details ?? undefined,
  );
}


export async function request<T>(
  config: LabnaRequestConfig,
): Promise<T> {
  const response = await apiClient.request<T>(config);
  return response.data;
}
