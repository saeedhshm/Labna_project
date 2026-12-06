/* global jest */

jest.mock(
  '@react-native-async-storage/async-storage',
  () => {
    const values = new Map();
    const storage = {
      getItem: jest.fn(key =>
        Promise.resolve(values.get(key) ?? null)),
      setItem: jest.fn((key, value) => {
        values.set(key, value);
        return Promise.resolve();
      }),
      removeItem: jest.fn(key => {
        values.delete(key);
        return Promise.resolve();
      }),
      clear: jest.fn(() => {
        values.clear();
        return Promise.resolve();
      }),
      getAllKeys: jest.fn(() =>
        Promise.resolve([...values.keys()])),
      multiGet: jest.fn(keys => Promise.resolve(
        keys.map(key => [key, values.get(key) ?? null]),
      )),
      multiSet: jest.fn(entries => {
        entries.forEach(([key, value]) => values.set(key, value));
        return Promise.resolve();
      }),
      multiRemove: jest.fn(keys => {
        keys.forEach(key => values.delete(key));
        return Promise.resolve();
      }),
      mergeItem: jest.fn(() => Promise.resolve()),
      multiMerge: jest.fn(() => Promise.resolve()),
    };

    return {
      __esModule: true,
      default: storage,
    };
  },
);

jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn(() => Promise.resolve(true)),
  getGenericPassword: jest.fn(() => Promise.resolve(false)),
  resetGenericPassword: jest.fn(() => Promise.resolve(true)),
}));

jest.mock('react-native-localize', () => ({
  getLocales: jest.fn(() => [{
    countryCode: 'US',
    languageCode: 'en',
    languageTag: 'en-US',
    isRTL: false,
  }]),
  addEventListener: jest.fn(() => ({
    remove: jest.fn(),
  })),
  removeEventListener: jest.fn(),
}));

jest.mock('react-native-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');

  return props => React.createElement(
    View,
    props,
    props.children,
  );
});

jest.mock(
  '@preeternal/react-native-cookie-manager',
  () => ({
    __esModule: true,
    default: {
      get: jest.fn(() => Promise.resolve({})),
      set: jest.fn(() => Promise.resolve(true)),
      clearByName: jest.fn(() => Promise.resolve(true)),
    },
  }),
);

jest.mock('@maplibre/maplibre-react-native', () => {
  const React = require('react');
  const { View } = require('react-native');
  const MapView = props =>
    React.createElement(View, props, props.children);

  return {
    __esModule: true,
    Map: MapView,
    Camera: () => null,
    ViewAnnotation: MapView,
    TransformRequestManager: { addHeader: jest.fn() },
  };
});
