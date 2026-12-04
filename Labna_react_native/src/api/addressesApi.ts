import type {
  CustomerAddress,
  CustomerAddressInput,
  DeleteAddressResponse,
} from '@src/api/contracts/auth';

import type {
  ApiResponse,
} from '@src/api/contracts/common';

import {
  request,
} from '@src/core/api/apiClient';

export const addressesApi = {
  getAll(signal?: AbortSignal) {
    return request<ApiResponse<CustomerAddress[]>>({
      method: 'GET',
      url: '/customer/addresses',
      signal,
    });
  },

  create(
    body: CustomerAddressInput,
    signal?: AbortSignal,
  ) {
    return request<ApiResponse<CustomerAddress>>({
      method: 'POST',
      url: '/customer/addresses',
      data: body,
      signal,
    });
  },

  update(
    id: string,
    body: CustomerAddressInput,
    signal?: AbortSignal,
  ) {
    return request<ApiResponse<CustomerAddress>>({
      method: 'PATCH',
      url: `/customer/addresses/${encodeURIComponent(
        id,
      )}`,
      data: body,
      signal,
    });
  },

  setDefault(
    id: string,
    signal?: AbortSignal,
  ) {
    return request<ApiResponse<CustomerAddress>>({
      method: 'PATCH',
      url: `/customer/addresses/${encodeURIComponent(
        id,
      )}/default`,
      signal,
    });
  },

  remove(
    id: string,
    signal?: AbortSignal,
  ) {
    return request<
      ApiResponse<DeleteAddressResponse>
    >({
      method: 'DELETE',
      url: `/customer/addresses/${encodeURIComponent(
        id,
      )}`,
      signal,
    });
  },
};
