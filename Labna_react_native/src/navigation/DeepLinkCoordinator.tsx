import {
  useEffect,
  useState,
} from 'react';

import {
  Linking,
} from 'react-native';

import type {
  NavigationContainerRefWithCurrent,
} from '@react-navigation/native';

import {
  useCatalog,
} from '@src/features/catalog/CatalogContext';

import type {
  RootStackParamList,
} from './navigationTypes';

import {
  deepLinkNeedsCatalog,
  parseDeepLink,
  type LabnaDeepLink,
} from './deepLinks';

type DeepLinkCoordinatorProps = {
  navigationRef:
    NavigationContainerRefWithCurrent<RootStackParamList>;
  navigationReady: boolean;
};

export function DeepLinkCoordinator({
  navigationRef,
  navigationReady,
}: DeepLinkCoordinatorProps) {
  const catalog = useCatalog();
  const [pending, setPending] =
    useState<LabnaDeepLink | null>(null);

  useEffect(() => {
    let active = true;

    Linking.getInitialURL()
      .then(value => {
        if (!active || !value) {
          return;
        }

        const link = parseDeepLink(value);

        if (link) {
          setPending(link);
        }
      })
      .catch(() => undefined);

    const subscription = Linking.addEventListener(
      'url',
      event => {
        const link = parseDeepLink(event.url);

        if (link) {
          // The most recent inbound link replaces an older pending one.
          setPending(link);
        }
      },
    );

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (
      !pending ||
      !navigationReady ||
      !navigationRef.isReady()
    ) {
      return;
    }

    if (deepLinkNeedsCatalog(pending)) {
      if (!catalog.snapshot) {
        if (catalog.isInitialLoading) {
          return;
        }

        setPending(null);
        return;
      }

      if (
        pending.kind === 'product' &&
        !catalog.snapshot.products.some(
          product => product.id === pending.id,
        )
      ) {
        setPending(null);
        return;
      }

      if (
        pending.kind === 'category' &&
        !catalog.snapshot.categories.some(
          category => category.id === pending.id,
        )
      ) {
        setPending(null);
        return;
      }
    }

    openDeepLink(navigationRef, pending);
    setPending(null);
  }, [
    catalog.isInitialLoading,
    catalog.snapshot,
    navigationReady,
    navigationRef,
    pending,
  ]);

  return null;
}

function openDeepLink(
  navigationRef:
    NavigationContainerRefWithCurrent<RootStackParamList>,
  link: LabnaDeepLink,
) {
  switch (link.kind) {
    case 'product':
      navigationRef.navigate('MainTabs', {
        screen: 'HomeTab',
        params: {
          screen: 'ProductDetails',
          params: { productId: link.id },
        },
      });
      break;
    case 'category':
      navigationRef.navigate('MainTabs', {
        screen: 'CatalogTab',
        params: {
          screen: 'Catalog',
          params: {
            initialCategoryId: link.id,
          },
        },
      });
      break;
    case 'favorites':
      navigateMore(navigationRef, 'Favorites');
      break;
    case 'recentlyViewed':
      navigateMore(navigationRef, 'RecentlyViewed');
      break;
    case 'cart':
      navigationRef.navigate('MainTabs', {
        screen: 'CartTab',
        params: { screen: 'Cart' },
      });
      break;
    case 'branches':
      navigateMore(navigationRef, 'Branches');
      break;
    case 'orders':
      navigateMore(navigationRef, 'Orders');
      break;
    case 'order':
      navigationRef.navigate('MainTabs', {
        screen: 'MoreTab',
        params: {
          screen: 'Orders',
          params: {
            pendingOrderId: link.id,
          },
        },
      });
      break;
  }
}

function navigateMore(
  navigationRef:
    NavigationContainerRefWithCurrent<RootStackParamList>,
  screen:
    | 'Favorites'
    | 'RecentlyViewed'
    | 'Branches'
    | 'Orders',
) {
  navigationRef.navigate('MainTabs', {
    screen: 'MoreTab',
    params: { screen },
  });
}
