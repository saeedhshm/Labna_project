import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { coordinate, mapLookup, type MapPlace } from '@labna/contracts';
import type { Config } from './config.js';
import { ApiError, respond } from './http.js';

const place = z.object({
  lat: z.string().min(1), lon: z.string().min(1), display_name: z.string().min(1),
  address: z.record(z.string(), z.string()).default({}),
});

export function mapRouter(config: Config) {
  const router = Router();
  router.post('/lookup', rateLimit({ windowMs: 60_000, limit: 20 }), async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const input = mapLookup.parse(req.body);
    if (!config.NOMINATIM_BASE_URL) throw new ApiError(503, 'MAP_LOOKUP_UNAVAILABLE', 'Address lookup unavailable');
    const search = 'query' in input;
    const url = new URL(config.NOMINATIM_BASE_URL.replace(/\/?$/, '/') + (search ? 'search' : 'reverse'));
    url.search = new URLSearchParams({ format: 'jsonv2', addressdetails: '1', 'accept-language': input.language,
      ...(search ? { q: input.query, limit: '5' } : { lat: String(input.coordinate.latitude), lon: String(input.coordinate.longitude) }),
    }).toString();
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(6000), redirect: 'error' });
      if (!response.ok) throw new Error();
      const raw = await response.json();
      const rows = z.array(place).parse(search ? raw : raw?.error ? [] : [raw]);
      const results: MapPlace[] = rows.map(({ lat, lon, display_name, address }) => ({
        label: display_name,
        coordinate: coordinate.parse({ latitude: Number(lat), longitude: Number(lon) }),
        city: address.city || address.town || address.village || address.state || '',
        area: address.suburb || address.neighbourhood || address.city_district || '',
        street: address.road || address.pedestrian || address.footway || '',
      }));
      respond(res, results);
    } catch {
      throw new ApiError(503, 'MAP_LOOKUP_UNAVAILABLE', 'Address lookup unavailable');
    }
  });
  return router;
}
