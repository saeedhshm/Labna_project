import * as Keychain from 'react-native-keychain';

import type {
  Customer,
} from '@src/api/contracts/auth';

const AUTH_TOKEN_SERVICE = 'com.labna.auth.access-token';
const USER_NAME = 'labna_customer';

export type StoredAuthSession = {
  version: 2;
  accessToken: string;
  accessTokenExpiresAt: number;
  refreshToken: string;
  customer: Customer;
};

export async function saveAuthSession(
  session: StoredAuthSession,
): Promise<void> {
  await Keychain.setGenericPassword(
    USER_NAME,
    JSON.stringify(session),
    {
    service: AUTH_TOKEN_SERVICE,
    },
  );
}

export async function getAuthSession():
Promise<StoredAuthSession | null> {
  const credentials = await Keychain.getGenericPassword({
    service: AUTH_TOKEN_SERVICE,
  });

  if (!credentials) {
    return null;
  }

  try {
    const value = JSON.parse(
      credentials.password,
    ) as Partial<StoredAuthSession>;

    if (
      value.version !== 2 ||
      typeof value.accessToken !== 'string' ||
      typeof value.accessTokenExpiresAt !== 'number' ||
      typeof value.refreshToken !== 'string' ||
      !value.customer ||
      typeof value.customer.id !== 'string'
    ) {
      return null;
    }

    return value as StoredAuthSession;
  } catch {
    // Version 1 stored only an access token. It cannot safely refresh, so it is
    // deliberately treated as signed out instead of preserving a broken login.
    return null;
  }
}

export async function removeAuthSession(): Promise<void> {
  await Keychain.resetGenericPassword({
    service: AUTH_TOKEN_SERVICE,
  });
}
