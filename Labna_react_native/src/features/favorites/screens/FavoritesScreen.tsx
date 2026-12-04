import React, {
  useMemo,
} from 'react';

import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Ionicons,
} from '@react-native-vector-icons/ionicons/static';

import type {
  BottomTabNavigationProp,
} from '@react-navigation/bottom-tabs';

import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import {
  useTranslation,
} from 'react-i18next';

import type {
  Product,
} from '@src/api/contracts/catalog';

import {
  ProductGrid,
} from '@src/components/catalog';

import {
  EmptyState,
  ErrorState,
  LoadingState,
  OfflineNotice,
} from '@src/components/states/ScreenStates';

import {
  useCatalog,
} from '@src/features/catalog/CatalogContext';

import {
  useFavorites,
} from '@src/features/favorites/FavoritesContext';

import {
  useRecentlyViewed,
} from '@src/features/recentlyViewed';

import type {
  AppLanguage,
} from '@src/i18n';

import type {
  HomeStackParamList,
  MainTabParamList,
  MoreStackParamList,
  RootStackParamList,
} from '@src/navigation/navigationTypes';

import {
  colors,
  radii,
  spacing,
  typography,
} from '@src/theme';

type FavoritesScreenProps =
  NativeStackScreenProps<
    MoreStackParamList,
    'Favorites'
  >;

type RecentlyViewedScreenProps =
  NativeStackScreenProps<
    MoreStackParamList,
    'RecentlyViewed'
  >;

type HomeRecentlyViewedScreenProps =
  NativeStackScreenProps<
    HomeStackParamList,
    'RecentlyViewed'
  >;

type MainTabNavigation =
  BottomTabNavigationProp<MainTabParamList>;

type RootNavigation =
  NativeStackNavigationProp<RootStackParamList>;

type SavedProductsContentProps = {
  productIDs: string[];
  isRestoring: boolean;
  showPersistenceError: boolean;
  emptyTitleKey: string;
  emptyMessageKey: string;
  browseProductsKey: string;
  emptyIcon: React.ComponentProps<
    typeof Ionicons
  >['name'];
  emptyTestID: string;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onBrowseProducts: () => void;
};

export function FavoritesScreen({
  navigation,
}: FavoritesScreenProps) {
  const favorites = useFavorites();

  return (
    <SavedProductsContent
      productIDs={favorites.favoriteProductIDs}
      isRestoring={favorites.isRestoring}
      showPersistenceError={
        favorites.persistenceFailed
      }
      emptyTitleKey="favorites.empty.title"
      emptyMessageKey="favorites.empty.message"
      browseProductsKey="favorites.browseProducts"
      emptyIcon="heart-outline"
      emptyTestID="favorites.empty"
      onOpenProduct={product => {
        navigation.navigate('ProductDetails', {
          productId: product.id,
        });
      }}
      onQuickAdd={product => {
        navigation
          .getParent<MainTabNavigation>()
          ?.getParent<RootNavigation>()
          ?.navigate('QuickAdd', {
            productId: product.id,
          });
      }}
      onBrowseProducts={() => {
        navigation
          .getParent<MainTabNavigation>()
          ?.navigate('CatalogTab');
      }}
    />
  );
}

export function RecentlyViewedScreen({
  navigation,
}: RecentlyViewedScreenProps) {
  const recentlyViewed = useRecentlyViewed();

  return (
    <SavedProductsContent
      productIDs={recentlyViewed.productIDs}
      isRestoring={recentlyViewed.isRestoring}
      showPersistenceError={false}
      emptyTitleKey="recentlyViewed.empty.title"
      emptyMessageKey="recentlyViewed.empty.message"
      browseProductsKey="recentlyViewed.browseProducts"
      emptyIcon="time-outline"
      emptyTestID="recentlyViewed.empty"
      onOpenProduct={product => {
        navigation.navigate('ProductDetails', {
          productId: product.id,
        });
      }}
      onQuickAdd={product => {
        navigation
          .getParent<MainTabNavigation>()
          ?.getParent<RootNavigation>()
          ?.navigate('QuickAdd', {
            productId: product.id,
          });
      }}
      onBrowseProducts={() => {
        navigation
          .getParent<MainTabNavigation>()
          ?.navigate('CatalogTab');
      }}
    />
  );
}

export function HomeRecentlyViewedScreen({
  navigation,
}: HomeRecentlyViewedScreenProps) {
  const recentlyViewed = useRecentlyViewed();

  return (
    <SavedProductsContent
      productIDs={recentlyViewed.productIDs}
      isRestoring={recentlyViewed.isRestoring}
      showPersistenceError={false}
      emptyTitleKey="recentlyViewed.empty.title"
      emptyMessageKey="recentlyViewed.empty.message"
      browseProductsKey="recentlyViewed.browseProducts"
      emptyIcon="time-outline"
      emptyTestID="recentlyViewed.empty"
      onOpenProduct={product => {
        navigation.navigate('ProductDetails', {
          productId: product.id,
        });
      }}
      onQuickAdd={product => {
        navigation
          .getParent<MainTabNavigation>()
          ?.getParent<RootNavigation>()
          ?.navigate('QuickAdd', {
            productId: product.id,
          });
      }}
      onBrowseProducts={() => {
        navigation
          .getParent<MainTabNavigation>()
          ?.navigate('CatalogTab');
      }}
    />
  );
}

function SavedProductsContent({
  productIDs,
  isRestoring,
  showPersistenceError,
  emptyTitleKey,
  emptyMessageKey,
  browseProductsKey,
  emptyIcon,
  emptyTestID,
  onOpenProduct,
  onQuickAdd,
  onBrowseProducts,
}: SavedProductsContentProps) {
  const { t, i18n } = useTranslation();
  const catalog = useCatalog();

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const products = useMemo(
    () =>
      productsForIDs(
        productIDs,
        catalog.snapshot?.products ?? [],
      ),
    [catalog.snapshot?.products, productIDs],
  );

  const screenStyle = [
    styles.screen,
    language === 'ar'
      ? styles.screenRTL
      : styles.screenLTR,
  ];

  if (
    (catalog.isInitialLoading &&
      !catalog.snapshot) ||
    isRestoring
  ) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <LoadingState title={t('data.loading')} />
      </SafeAreaView>
    );
  }

  if (catalog.error && !catalog.snapshot) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <ErrorState
          title={t('data.error.title')}
          message={catalog.error}
          retryTitle={t('data.retry')}
          onRetry={catalog.reload}
        />
      </SafeAreaView>
    );
  }

  if (!catalog.snapshot) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <LoadingState title={t('data.loading')} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={screenStyle}
    >
      {catalog.refreshError &&
      catalog.refreshErrorIsOffline ? (
        <OfflineNotice
          message={t(
            'catalog.offlineSavedData',
          )}
        />
      ) : null}

      <ScrollView
        alwaysBounceVertical
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={catalog.isRefreshing}
            tintColor={colors.labnaGreen}
            colors={[colors.labnaGreen]}
            onRefresh={catalog.reload}
          />
        }
        contentContainerStyle={styles.content}
      >
        {showPersistenceError ? (
          <View
            accessible
            accessibilityLabel={t(
              'favorites.persistenceError',
            )}
            testID="favorites.persistenceError"
            style={styles.warningNotice}
          >
            <Ionicons
              accessible={false}
              name="save-outline"
              size={20}
              color={colors.warning}
            />

            <Text
              accessible={false}
              style={styles.warningText}
            >
              {t('favorites.persistenceError')}
            </Text>
          </View>
        ) : null}

        {products.length ? (
          <ProductGrid
            products={products}
            onOpen={onOpenProduct}
            onQuickAdd={onQuickAdd}
          />
        ) : (
          <View
            testID={emptyTestID}
            style={styles.emptyState}
          >
            <EmptyState
              title={t(emptyTitleKey)}
              message={t(emptyMessageKey)}
              icon={emptyIcon}
              actionTitle={t(browseProductsKey)}
              onAction={onBrowseProducts}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function productsForIDs(
  productIDs: string[],
  products: Product[],
): Product[] {
  const productsByID = new Map(
    products.map(product => [product.id, product]),
  );

  return productIDs.flatMap(productID => {
    const product = productsByID.get(productID);
    return product ? [product] : [];
  });
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream25,
  },
  screenLTR: { direction: 'ltr' },
  screenRTL: { direction: 'rtl' },
  content: {
    flexGrow: 1,
    gap: spacing.medium,
    padding: spacing.large,
    paddingBottom: spacing.extraLarge,
  },
  warningNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.small,
    padding: spacing.medium,
    borderRadius: radii.medium,
    backgroundColor: colors.warning10,
  },
  warningText: {
    ...typography.body,
    flex: 1,
    color: colors.warning,
    textAlign: 'auto',
  },
  emptyState: {
    flex: 1,
    minHeight: 420,
  },
});
