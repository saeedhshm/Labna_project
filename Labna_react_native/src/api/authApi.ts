import { request } from '@src/core/api/apiClient';
import {
  CUSTOMER_AUTH_ORIGIN,
} from '@src/api/api';
import type { ApiResponse } from '@src/api/contracts/common';

import type {
  AuthResponse,
  ChangePasswordRequest,
  ChangePasswordResponse,
  LoginRequest,
  LogoutResponse,
  RegisterRequest,
  UpdateProfileRequest,
} from '@src/api/contracts/auth';

export const authApi = {
  register(
    body: RegisterRequest,
    signal?: AbortSignal,
  ) {
    return request<ApiResponse<AuthResponse>>({
      method: 'POST',
      url: '/customer/auth/register',
      data: body,
      signal,
      skipAuth: true,
      skipAuthRefresh: true,
      withCredentials: true,
      headers: {
        Origin: CUSTOMER_AUTH_ORIGIN,
      },
    });
  },

  login(
    body: LoginRequest,
    signal?: AbortSignal,
  ) {
    return request<ApiResponse<AuthResponse>>({
      method: 'POST',
      url: '/customer/auth/login',
      data: body,
      signal,
      skipAuth: true,
      skipAuthRefresh: true,
      withCredentials: true,
      headers: {
        Origin: CUSTOMER_AUTH_ORIGIN,
      },
    });
  },

  refresh(signal?: AbortSignal) {
    return request<ApiResponse<AuthResponse>>({
      method: 'POST',
      url: '/customer/auth/refresh',
      signal,
      skipAuth: true,
      skipAuthRefresh: true,
      withCredentials: true,
      headers: {
        Origin: CUSTOMER_AUTH_ORIGIN,
      },
    });
  },

  logout(signal?: AbortSignal) {
    return request<ApiResponse<LogoutResponse>>({
      method: 'POST',
      url: '/customer/auth/logout',
      signal,
      skipAuthRefresh: true,
      withCredentials: true,
      headers: {
        Origin: CUSTOMER_AUTH_ORIGIN,
      },
    });
  },

  getCurrentCustomer(signal?: AbortSignal) {
    return request<ApiResponse<AuthResponse['customer']>>({
      method: 'GET',
      url: '/customer/me',
      signal,
    });
  },

  updateProfile(
    body: UpdateProfileRequest,
    signal?: AbortSignal,
  ) {
    return request<
      ApiResponse<AuthResponse['customer']>
    >({
      method: 'PATCH',
      url: '/customer/me',
      data: body,
      signal,
    });
  },

  changePassword(
    body: ChangePasswordRequest,
    signal?: AbortSignal,
  ) {
    return request<
      ApiResponse<ChangePasswordResponse>
    >({
      method: 'PATCH',
      url: '/customer/me/password',
      data: body,
      signal,
    });
  },
};
