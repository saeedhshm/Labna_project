import React, { useEffect, useRef, useState } from 'react';
import { Platform, Text } from 'react-native';
import { LocationManager } from '@maplibre/maplibre-react-native';
import { useTranslation } from 'react-i18next';
import { SecondaryButton } from '@src/components/buttons';
import type { Coordinate } from '@src/components/LocationMap';
import { request } from '@src/core/api/apiClient';

type Fields = {
  coordinate?: Coordinate;
  area: string;
  city: string;
  street: string;
};
type Place = Fields & { label: string; coordinate: Coordinate };

export function AddressMapActions({
  address,
  onChange,
}: {
  address: Fields;
  onChange: (patch: Partial<Fields>) => void;
}) {
  const { t, i18n } = useTranslation();
  const [places, setPlaces] = useState<Place[]>([]);
  const [reverse, setReverse] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const active = useRef(true);
  const stopGps = useRef<() => void>(() => {});
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      stopGps.current();
    };
  }, []);
  const query = [address.street, address.area, address.city]
    .map(s => s.trim())
    .filter(Boolean)
    .join(', ');
  async function lookup(byPin: boolean) {
    setBusy(true);
    setPlaces([]);
    setMessage('');
    try {
      const { data } = await request<{ data: Place[] }>({
        method: 'POST',
        url: '/maps/lookup',
        skipAuth: true,
        data: {
          ...(byPin ? { coordinate: address.coordinate } : { query }),
          language: i18n.resolvedLanguage?.startsWith('ar') ? 'ar' : 'en',
        },
      });
      if (!active.current) return;
      setPlaces(data);
      setReverse(byPin);
      if (!data.length) setMessage(t('map.noResults'));
    } catch {
      if (active.current) setMessage(t('map.unavailable'));
    } finally {
      if (active.current) setBusy(false);
    }
  }
  async function locate() {
    setBusy(true);
    setMessage('');
    try {
      if (!(await LocationManager.requestPermissions())) throw new Error();
      if (!active.current) return;
      const listener: Parameters<typeof LocationManager.addListener>[0] = ({
        coords,
        timestamp,
      }) => {
        const timeMs = Platform.OS === 'ios' ? timestamp * 1000 : timestamp;
        if (!active.current || Math.abs(Date.now() - timeMs) > 60000) return;
        stopGps.current();
        setBusy(false);
        onChange({
          coordinate: {
            latitude: coords.latitude,
            longitude: coords.longitude,
          },
        });
      };
      const timeout = setTimeout(() => {
        stopGps.current();
        setBusy(false);
        setMessage(t('map.gpsUnavailable'));
      }, 12000);
      stopGps.current = () => {
        clearTimeout(timeout);
        LocationManager.removeListener(listener);
        stopGps.current = () => {};
      };
      LocationManager.addListener(listener);
    } catch {
      if (active.current) {
        setBusy(false);
        setMessage(t('map.gpsUnavailable'));
      }
    }
  }
  return (
    <>
      <SecondaryButton
        title={t('map.search')}
        disabled={busy || query.length < 2}
        onPress={() => lookup(false)}
      />
      {address.coordinate && (
        <SecondaryButton
          title={t('map.reverse')}
          disabled={busy}
          onPress={() => lookup(true)}
        />
      )}
      <SecondaryButton
        title={t('map.current')}
        disabled={busy}
        onPress={locate}
      />
      {message ? <Text accessibilityLiveRegion="polite">{message}</Text> : null}
      {places.map((place, index) => (
        <SecondaryButton
          key={index}
          title={place.label}
          onPress={() => {
            onChange(
              reverse
                ? {
                    city: place.city || address.city,
                    area: place.area || address.area,
                    street: place.street || address.street,
                  }
                : { coordinate: place.coordinate },
            );
            setPlaces([]);
          }}
        />
      ))}
    </>
  );
}
