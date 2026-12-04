import React, {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Modal,
  Pressable,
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
  LabnaSearchField,
} from '@src/components/forms';

import {
  EmptyState,
  ErrorState,
  LoadingState,
  OfflineNotice,
} from '@src/components/states/ScreenStates';

import type {
  AppLanguage,
} from '@src/i18n';

import type {
  CatalogStackParamList,
  HomeStackParamList,
  RootStackParamList,
} from '@src/navigation/navigationTypes';

import {
  colors,
  radii,
  sizes,
  spacing,
  typography,
} from '@src/theme';

import {
  useCatalog,
} from '../CatalogContext';

import {
  localizedText,
  queryCatalogProducts,
  type CatalogSortOption,
} from '../catalogFormatting';

type CatalogTabScreenProps =
  NativeStackScreenProps<
    CatalogStackParamList,
    'Catalog'
  >;

type CategoryCatalogScreenProps =
  NativeStackScreenProps<
    HomeStackParamList,
    'CategoryCatalog'
  >;

type RootNavigation =
  NativeStackNavigationProp<
    RootStackParamList
  >;

type CatalogContentProps = {
  initialCategoryId?: string;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
};

const sortOptions: CatalogSortOption[] = [
  'featured',
  'name',
  'priceLow',
  'priceHigh',
];

export function CatalogTabScreen({
  navigation,
  route,
}: CatalogTabScreenProps) {
  return (
    <CatalogContent
      initialCategoryId={
        route.params?.initialCategoryId
      }
      onOpenProduct={product => {
        navigation.navigate(
          'ProductDetails',
          {
            productId: product.id,
          },
        );
      }}
      onQuickAdd={product => {
        const tabNavigation =
          navigation.getParent();

        const rootNavigation =
          tabNavigation
            ?.getParent<RootNavigation>();

        rootNavigation?.navigate(
          'QuickAdd',
          {
            productId: product.id,
          },
        );
      }}
    />
  );
}

export function CategoryCatalogScreen({
  navigation,
  route,
}: CategoryCatalogScreenProps) {
  return (
    <CatalogContent
      initialCategoryId={
        route.params.categoryId
      }
      onOpenProduct={product => {
        navigation.navigate(
          'ProductDetails',
          {
            productId: product.id,
          },
        );
      }}
      onQuickAdd={product => {
        const tabNavigation =
          navigation.getParent();

        const rootNavigation =
          tabNavigation
            ?.getParent<RootNavigation>();

        rootNavigation?.navigate(
          'QuickAdd',
          {
            productId: product.id,
          },
        );
      }}
    />
  );
}

function CatalogContent({
  initialCategoryId,
  onOpenProduct,
  onQuickAdd,
}: CatalogContentProps) {
  const { t, i18n } = useTranslation();

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const isArabic = language === 'ar';

  const {
    snapshot,
    isInitialLoading,
    isRefreshing,
    error,
    refreshError,
    refreshErrorIsOffline,
    reload,
  } = useCatalog();

  const [searchText, setSearchText] =
    useState('');

  const [selectedCategoryId,
    setSelectedCategoryId] =
    useState<string | null>(
      initialCategoryId ?? null,
    );

  const [sort, setSort] =
    useState<CatalogSortOption>(
      'featured',
    );

  const [sortMenuVisible,
    setSortMenuVisible] =
    useState(false);

  useEffect(() => {
    setSelectedCategoryId(
      initialCategoryId ?? null,
    );
  }, [initialCategoryId]);

  const products = useMemo(
    () =>
      queryCatalogProducts(
        snapshot?.products ?? [],
        searchText,
        selectedCategoryId,
        sort,
        language,
      ),
    [
      language,
      searchText,
      selectedCategoryId,
      snapshot?.products,
      sort,
    ],
  );

  function clearFilters() {
    setSearchText('');
    setSelectedCategoryId(null);
  }

  const screenStyle = [
    styles.screen,
    isArabic
      ? styles.screenRTL
      : styles.screenLTR,
  ];

  if (isInitialLoading && !snapshot) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <LoadingState
          title={t('data.loading')}
        />
      </SafeAreaView>
    );
  }

  if (error && !snapshot) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <ErrorState
          title={t('data.error.title')}
          message={error}
          retryTitle={t('data.retry')}
          onRetry={reload}
        />
      </SafeAreaView>
    );
  }

  if (!snapshot) {
    return (
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={screenStyle}
      >
        <LoadingState
          title={t('data.loading')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={screenStyle}
    >
      {refreshError &&
      refreshErrorIsOffline ? (
        <OfflineNotice
          message={t(
            'catalog.offlineSavedData',
          )}
        />
      ) : null}

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            tintColor={colors.labnaGreen}
            colors={[colors.labnaGreen]}
            onRefresh={reload}
          />
        }
        contentContainerStyle={
          styles.content
        }
      >
        <LabnaSearchField
          value={searchText}
          onChangeText={setSearchText}
        />

        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={
            styles.categoryList
          }
        >
          <CategoryChip
            title={t('category.all')}
            selected={
              selectedCategoryId === null
            }
            onPress={() => {
              setSelectedCategoryId(null);
            }}
          />

          {snapshot.categories.map(
            category => (
              <CategoryChip
                key={category.id}
                title={localizedText(
                  category.name,
                  language,
                )}
                selected={
                  selectedCategoryId ===
                  category.id
                }
                onPress={() => {
                  setSelectedCategoryId(
                    category.id,
                  );
                }}
              />
            ),
          )}
        </ScrollView>

        <View style={styles.countRow}>
          <Text style={styles.countText}>
            {t('catalog.count', {
              count: products.length,
            })}
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(
              'sort.title',
            )}
            onPress={() => {
              setSortMenuVisible(true);
            }}
            style={({ pressed }) => [
              styles.sortButton,
              pressed
                ? styles.sortButtonPressed
                : undefined,
            ]}
          >
            <Text style={styles.sortButtonText}>
              {t(`sort.${sort}`)}
            </Text>

            <Ionicons
              accessible={false}
              name="swap-vertical"
              size={18}
              color={colors.labnaGreen}
            />
          </Pressable>
        </View>

        {products.length ? (
          <ProductGrid
            products={products}
            onOpen={onOpenProduct}
            onQuickAdd={onQuickAdd}
          />
        ) : (
          <View style={styles.emptyState}>
            <EmptyState
              title={t(
                'search.empty.title',
              )}
              message={t(
                'search.empty.message',
              )}
              icon="search-outline"
              actionTitle={t(
                'filters.clear',
              )}
              onAction={clearFilters}
            />
          </View>
        )}
      </ScrollView>

      <SortMenu
        visible={sortMenuVisible}
        selectedSort={sort}
        onSelect={setSort}
        onClose={() => {
          setSortMenuVisible(false);
        }}
      />
    </SafeAreaView>
  );
}

type CategoryChipProps = {
  title: string;
  selected: boolean;
  onPress: () => void;
};

function CategoryChip({
  title,
  selected,
  onPress,
}: CategoryChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.categoryChip,
        selected
          ? styles.categoryChipSelected
          : styles.categoryChipResting,
        pressed
          ? styles.categoryChipPressed
          : undefined,
      ]}
    >
      <Text
        style={[
          styles.categoryChipText,
          selected
            ? styles.categoryChipTextSelected
            : styles.categoryChipTextResting,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

type SortMenuProps = {
  visible: boolean;
  selectedSort: CatalogSortOption;
  onSelect: (
    option: CatalogSortOption,
  ) => void;
  onClose: () => void;
};

function SortMenu({
  visible,
  selectedSort,
  onSelect,
  onClose,
}: SortMenuProps) {
  const { t, i18n } = useTranslation();

  const isArabic =
    i18n.resolvedLanguage?.startsWith('ar');

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(
          'action.close',
        )}
        onPress={onClose}
        style={styles.modalBackdrop}
      >
        <Pressable
          accessibilityRole="menu"
          onPress={event => {
            event.stopPropagation();
          }}
          style={[
            styles.sortMenu,
            isArabic
              ? styles.sortMenuRTL
              : styles.sortMenuLTR,
          ]}
        >
          <Text style={styles.sortMenuTitle}>
            {t('sort.title')}
          </Text>

          {sortOptions.map(option => {
            const selected =
              option === selectedSort;

            return (
              <Pressable
                key={option}
                accessibilityRole="menuitem"
                accessibilityState={{
                  selected,
                }}
                onPress={() => {
                  onSelect(option);
                  onClose();
                }}
                style={({ pressed }) => [
                  styles.sortOption,
                  pressed
                    ? styles.sortOptionPressed
                    : undefined,
                ]}
              >
                <Text
                  style={[
                    styles.sortOptionText,
                    selected
                      ? styles.sortOptionTextSelected
                      : undefined,
                  ]}
                >
                  {t(`sort.${option}`)}
                </Text>

                {selected ? (
                  <Ionicons
                    accessible={false}
                    name="checkmark"
                    size={22}
                    color={colors.labnaGreen}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream25,
  },

  screenLTR: {
    direction: 'ltr',
  },

  screenRTL: {
    direction: 'rtl',
  },

  content: {
    gap: spacing.large,
    paddingHorizontal: spacing.large,
    paddingTop: spacing.medium,
    paddingBottom: spacing.extraLarge,
  },

  categoryList: {
    flexDirection: 'row',
    gap: spacing.small,
    paddingHorizontal: 1,
  },

  categoryChip: {
    minHeight: sizes.minimumTouchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.medium,
    borderRadius: sizes.minimumTouchTarget / 2,
    borderWidth: 1,
  },

  categoryChipSelected: {
    borderColor: colors.labnaBorder,
    backgroundColor: colors.labnaGreen,
  },

  categoryChipResting: {
    borderColor: colors.labnaBorder,
    backgroundColor: colors.white,
  },

  categoryChipPressed: {
    opacity: 0.82,
  },

  categoryChipText: {
    ...typography.headline,
    textAlign: 'auto',
  },

  categoryChipTextSelected: {
    color: colors.white,
  },

  categoryChipTextResting: {
    color: colors.labnaGreen,
  },

  countRow: {
    minHeight: sizes.minimumTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
  },

  countText: {
    ...typography.body,
    flex: 1,
    color: colors.labnaMuted,
    textAlign: 'auto',
  },

  sortButton: {
    minHeight: sizes.minimumTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.extraSmall,
    paddingHorizontal: spacing.small,
    borderRadius: radii.medium,
  },

  sortButtonPressed: {
    backgroundColor: colors.green12,
  },

  sortButtonText: {
    ...typography.headline,
    color: colors.labnaGreen,
  },

  emptyState: {
    minHeight: 320,
  },

  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.large,
    backgroundColor: colors.black72,
  },

  sortMenu: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    overflow: 'hidden',
    borderRadius: radii.large,
    backgroundColor: colors.white,
  },

  sortMenuLTR: {
    direction: 'ltr',
  },

  sortMenuRTL: {
    direction: 'rtl',
  },

  sortMenuTitle: {
    ...typography.brand,
    paddingHorizontal: spacing.large,
    paddingTop: spacing.large,
    paddingBottom: spacing.medium,
    color: colors.labnaInk,
    textAlign: 'auto',
  },

  sortOption: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.medium,
    paddingHorizontal: spacing.large,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.labnaBorder,
  },

  sortOptionPressed: {
    backgroundColor: colors.cream55,
  },

  sortOptionText: {
    ...typography.body,
    flex: 1,
    color: colors.labnaInk,
    textAlign: 'auto',
  },

  sortOptionTextSelected: {
    ...typography.headline,
    color: colors.labnaGreen,
  },
});
