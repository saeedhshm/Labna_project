import { afterEach, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { readConfig } from '../src/config.js';

const base = readConfig({ JWT_SECRET: 'x'.repeat(64), CURSOR_SECRET: 'y'.repeat(64),
  WEB_ORIGINS: 'http://localhost', MEDIA_ORIGINS: 'https://example.com', MONGODB_URI: 'mongodb://unused' });
const app = createApp({ ...base, NOMINATIM_BASE_URL: 'http://local-maps.test/api/' });
const lookup = (body: object) => request(app).post('/api/v1/maps/lookup').send(body);
afterEach(() => vi.unstubAllGlobals());

it('returns localized candidates for search and reverse lookup', async () => {
  const place = { lat: '30', lon: '31', display_name: 'شارع النيل', address: { city: 'القاهرة', road: 'شارع النيل' } };
  const upstream = vi.fn(async (url: URL) => {
    expect(url.searchParams.get('accept-language')).toBe('ar');
    return Response.json(url.pathname.endsWith('/search') ? [place] : place);
  });
  vi.stubGlobal('fetch', upstream);
  const point = { latitude: 30, longitude: 31 };
  for (const input of [{ query: 'شارع النيل' }, { coordinate: point }]) {
    const response = await lookup({ ...input, language: 'ar' });
    expect(response.status).toBe(200);
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body.data[0]).toMatchObject({ coordinate: point, area: '', street: place.display_name });
  }
  expect(upstream.mock.calls[0][0].searchParams.get('q')).toBe(place.display_name);
  expect(upstream.mock.calls[1][0].searchParams.get('lon')).toBe('31');
});

it('rejects invalid pins and handles unavailable or unconfigured providers', async () => {
  const upstream = vi.fn().mockRejectedValue(new Error('offline'));
  vi.stubGlobal('fetch', upstream);
  expect((await lookup({ coordinate: { latitude: 100, longitude: 31 }, language: 'ar' })).status).toBe(422);
  expect((await request(createApp(base)).post('/api/v1/maps/lookup').send({ query: 'Maadi', language: 'en' })).status).toBe(503);
  expect(upstream).not.toHaveBeenCalled();
  expect((await lookup({ query: 'Maadi', language: 'en' })).status).toBe(503);
});
