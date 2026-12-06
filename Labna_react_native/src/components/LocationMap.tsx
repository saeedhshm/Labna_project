import React, { useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import {
  Map,
  Camera,
  ViewAnnotation,
  TransformRequestManager,
  type CameraRef,
  type StyleSpecification,
} from '@maplibre/maplibre-react-native';
import { colors } from '@src/theme';
import { useTranslation } from 'react-i18next';
import type { Branch } from '@src/api/contracts/catalog';

export type Coordinate = Branch['coordinate'];

const style: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      maxzoom: 19,
    },
  },
  layers: [{ id: 'streets', type: 'raster', source: 'osm' }],
};
TransformRequestManager.addHeader({
  id: 'labna-osm',
  match: /^https:\/\/tile\.openstreetmap\.org\//,
  name: 'User-Agent',
  value: 'LabnaStorefront/1.0 (com.saeed.Labna.rn)',
});

export function LocationMap({
  coordinate,
  label,
  onSelect,
  testID,
}: {
  coordinate?: Coordinate;
  label: string;
  onSelect?: (p: Coordinate) => void;
  testID?: string;
}) {
  const camera = useRef<CameraRef>(null);
  const { t } = useTranslation();
  const [unavailable, setUnavailable] = useState(false);
  const latitude = coordinate?.latitude,
    longitude = coordinate?.longitude;
  useEffect(() => {
    if (latitude !== undefined && longitude !== undefined)
      camera.current?.jumpTo({ center: [longitude, latitude], zoom: 16 });
  }, [latitude, longitude]);
  return (
    <View>
      <Map
        testID={testID}
        accessibilityLabel={label}
        style={styles.map}
        mapStyle={style}
        onDidFailLoadingMap={() => setUnavailable(true)}
        onDidFinishLoadingMap={() => setUnavailable(false)}
        onPress={e => {
          const [lng, lat] = e.nativeEvent.lngLat;
          onSelect?.({ latitude: lat, longitude: lng });
        }}
      >
        <Camera
          ref={camera}
          initialViewState={{
            center: [longitude ?? 31.2357, latitude ?? 30.0444],
            zoom: coordinate ? 16 : 11,
          }}
        />
        {coordinate && (
          <ViewAnnotation
            id="location"
            lngLat={[coordinate.longitude, coordinate.latitude]}
            draggable={Boolean(onSelect)}
            onDragEnd={e => {
              const [lng, lat] = e.nativeEvent.lngLat;
              onSelect?.({ latitude: lat, longitude: lng });
            }}
          >
            <View collapsable={false} style={styles.pin} />
          </ViewAnnotation>
        )}
      </Map>
      {unavailable && <Text accessibilityLiveRegion="polite">{t('map.loadError')}</Text>}
      {coordinate && onSelect && <Text accessibilityLiveRegion="polite">
        {t('map.selected', { latitude: coordinate.latitude.toFixed(5), longitude: coordinate.longitude.toFixed(5) })}
      </Text>}
      <Text
        accessibilityRole="link"
        onPress={() => {
          Linking.openURL('https://www.openstreetmap.org/copyright').catch(
            () => undefined,
          );
        }}
      >
        © OpenStreetMap contributors
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { height: 240, width: '100%' },
  pin: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'white',
    backgroundColor: colors.labnaGreen,
  },
});
