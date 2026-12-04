let accessToken: string | null = null;
let accessTokenExpiresAt = 0;

export function setAccessToken(
  token: string | null,
  expiresAt = 0,
): void {
  accessToken = token;
  accessTokenExpiresAt = token ? expiresAt : 0;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function hasUsableAccessToken(): boolean {
  return Boolean(
    accessToken &&
    accessTokenExpiresAt > Date.now() + 30_000,
  );
}

export function clearAccessToken(): void {
  accessToken = null;
  accessTokenExpiresAt = 0;
}
