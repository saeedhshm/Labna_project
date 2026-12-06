/// <reference types="vite/client" />
import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './pin.css';
import type { Coordinate } from '@labna/contracts';

export type MapProps = { coordinate?: Coordinate; label: string; onSelect?: (point: Coordinate) => void };

export function LocationMap({ coordinate, label, onSelect, language }: MapProps & { language: 'ar' | 'en' }) {
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const select = useRef(onSelect);
  const initial = useRef(coordinate);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    select.current = onSelect;
  }, [onSelect]);
  useEffect(() => {
    const center = initial.current;
    const instance = L.map(host.current!, { scrollWheelZoom: false, zoomControl: false }).setView(center ? [center.latitude, center.longitude] : [30.0444, 31.2357], center ? 16 : 11);
    L.tileLayer(import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    })
      .on('tileerror', () => setUnavailable(true))
      .on('tileload', () => setUnavailable(false))
      .addTo(instance);
    const choose = (p: L.LatLng) => select.current?.({ latitude: p.lat, longitude: p.wrap().lng });
    instance.on('click', (e) => choose(e.latlng));
    instance.on('keypress', (e) => {
      if (e.originalEvent.key === 'Enter' && e.originalEvent.target === host.current) {
        e.originalEvent.preventDefault();
        choose(instance.getCenter());
      }
    });
    map.current = instance;
    return () => {
      instance.remove();
      map.current = null;
    };
  }, []);
  useEffect(() => {
    if (!map.current) return;
    const zoom = L.control.zoom({
      zoomInTitle: language === 'ar' ? 'تكبير الخريطة' : 'Zoom in',
      zoomOutTitle: language === 'ar' ? 'تصغير الخريطة' : 'Zoom out',
    }).addTo(map.current);
    return () => { zoom.remove(); };
  }, [language]);
  const lat = coordinate?.latitude, lon = coordinate?.longitude;
  useEffect(() => {
    if (!map.current || lat === undefined || lon === undefined) return;
    const point: L.LatLngTuple = [lat, lon];
    map.current.setView(point, Math.max(map.current.getZoom(), 16));
    const pin = L.marker(point, {
      icon: L.divIcon({ className: 'delivery-map-pin', iconSize: [20, 20] }),
      draggable: Boolean(select.current),
      keyboard: false,
      interactive: Boolean(select.current),
    }).addTo(map.current);
    pin.on('dragend', () => {
      const { lat: latitude, lng: longitude } = pin.getLatLng().wrap();
      select.current?.({ latitude, longitude });
    });
    return () => { pin.remove(); };
  }, [lat, lon]);
  return (
    <>
      <div ref={host} role="region" aria-label={label} dir="ltr" style={{ height: 240, isolation: 'isolate' }} />
      {unavailable && <small role="status">{language === 'ar' ? 'تعذر تحميل جزء من الخريطة.' : 'Some map tiles could not load.'}</small>}
    </>
  );
}
