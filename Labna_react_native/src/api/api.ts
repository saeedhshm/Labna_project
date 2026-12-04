import { Platform } from 'react-native';

const DEVELOPMENT_HOST = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';

export const API_BASE_URL = __DEV__
  ? `http://${DEVELOPMENT_HOST}:3001/api/v1`
  : 'https://api.example.com/api/v1';

export const API_TIMEOUT_MS = 30_000;

// Must stay allow-listed in the API's WEB_ORIGINS setting. Native clients send
// it explicitly whenever the HttpOnly refresh cookie is present.
export const CUSTOMER_AUTH_ORIGIN = __DEV__
  ? 'http://localhost:5174'
  : 'https://store.example.com';
