import { useEffect, useRef, useState } from 'react';
import { LocationMap as SharedLocationMap, type MapProps } from '@labna/maps';
import type { Coordinate, MapLookup, MapPlace } from '@labna/contracts';
import { api } from './api';
import { useLanguage } from './i18n';

export function LocationMap(props: MapProps) {
  const { locale } = useLanguage();
  return <SharedLocationMap {...props} language={locale} />;
}

type AddressFields = { coordinate?: Coordinate; city: string; area: string; street: string };
export function AddressMap({ address, onChange }: { address: AddressFields; onChange: (fields: Partial<AddressFields>) => void }) {
  const { t } = useLanguage();
  const hint = t('اضغط لتحديد المدخل، أو حرّك الخريطة بالأسهم واضغط Enter.', 'Tap the entrance, or pan with the arrow keys and press Enter.');
  return (
    <div className="address-map">
      <p>{hint}</p>
      <LocationMap coordinate={address.coordinate} label={hint} onSelect={(coordinate) => onChange({ coordinate })} />
      {address.coordinate && <small role="status">{t('نقطة التوصيل المحددة:', 'Selected delivery pin:')} <bdi dir="ltr">{address.coordinate.latitude.toFixed(5)}, {address.coordinate.longitude.toFixed(5)}</bdi></small>}
      <MapActions key={JSON.stringify([address.city, address.area, address.street, address.coordinate])} address={address} onChange={onChange} />
    </div>
  );
}

function MapActions({ address, onChange }: { address: AddressFields; onChange: (fields: Partial<AddressFields>) => void }) {
  const { locale, t } = useLanguage();
  const [results, setResults] = useState<MapPlace[]>([]);
  const [reverse, setReverse] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  const query = [address.street, address.area, address.city]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(', ');
  async function lookup(input: MapLookup) {
    setBusy(true);
    setResults([]);
    setMessage('');
    try {
      const { data } = await api.mapLookup(input);
      if (!active.current) return;
      setReverse('coordinate' in input);
      setResults(data);
      if (!data.length) setMessage(t('لم نجد عنوانًا مطابقًا.', 'No matching address.'));
    } catch {
      if (active.current) setMessage(t('البحث غير متاح. يمكنك كتابة العنوان وتحديد النقطة يدويًا.', 'Lookup unavailable. Enter the address and choose a point manually.'));
    } finally {
      if (active.current) setBusy(false);
    }
  }
  return (
    <>
      <button className="secondary-button" type="button" disabled={busy || query.length < 2} onClick={() => void lookup({ query, language: locale })}>
        {t('اعرض العنوان على الخريطة', 'Find address on map')}
      </button>
      {address.coordinate && (
        <button className="secondary-button" type="button" disabled={busy} onClick={() => void lookup({ coordinate: address.coordinate!, language: locale })}>
          {t('اقترح عنوانًا للنقطة', 'Suggest address for pin')}
        </button>
      )}
      {navigator.geolocation && (
        <button
          className="secondary-button"
          type="button"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            navigator.geolocation.getCurrentPosition(
              ({ coords }) => {
                if (active.current) {
                  setBusy(false);
                  onChange({ coordinate: { latitude: coords.latitude, longitude: coords.longitude } });
                }
              },
              () => {
                if (active.current) {
                  setBusy(false);
                  setMessage(t('تعذر تحديد موقعك. اختر نقطة على الخريطة.', 'Location unavailable. Choose a point on the map.'));
                }
              },
              { timeout: 10000, enableHighAccuracy: true },
            );
          }}
        >
          {t('استخدم موقعي الحالي', 'Use my current location')}
        </button>
      )}
      <div role="status">{busy ? t('جارٍ تحديد الموقع…', 'Looking up location…') : message}</div>
      {results.map((place, index) => (
        <button
          key={index}
          className="secondary-button"
          type="button"
          onClick={() => {
            onChange(reverse ? { city: place.city || address.city, area: place.area || address.area, street: place.street || address.street } : { coordinate: place.coordinate });
            setResults([]);
          }}
        >
          {reverse ? t('استخدم العنوان: ', 'Use address: ') : ''}
          {place.label}
        </button>
      ))}
    </>
  );
}
