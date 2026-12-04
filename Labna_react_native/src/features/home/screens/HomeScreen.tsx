import React, {
    useMemo,
    useState,
  } from 'react';
  
  import {
    Linking,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
  } from 'react-native';
  
  import type {
    NativeStackScreenProps,
  } from '@react-navigation/native-stack';
  
  import type {
    NativeStackNavigationProp,
  } from '@react-navigation/native-stack';
  
  import {
    SafeAreaView,
  } from 'react-native-safe-area-context';
  
  import {
    useTranslation,
  } from 'react-i18next';
  
  import type {
    Banner,
    Product,
  } from '@src/api/contracts/catalog';
  
  import {
    BannerCarousel,
    CategoryCard,
    ProductCard,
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
    useRecentlyViewed,
  } from '@src/features/recentlyViewed/RecentlyViewedContext';
  
  import {
    searchProducts,
    sortProductsByFeatured,
  } from '@src/features/catalog/catalogFormatting';
  
  import type {
    AppLanguage,
  } from '@src/i18n';
  
  import type {
    HomeStackParamList,
    RootStackParamList,
  } from '@src/navigation/navigationTypes';
  
  import {
    colors,
    sizes,
    spacing,
    typography,
  } from '@src/theme';
  
  import {
    HomeHeader,
  } from '../components';
  
  type HomeScreenProps =
    NativeStackScreenProps<
      HomeStackParamList,
      'Home'
    >;
  
  type RootNavigation =
    NativeStackNavigationProp<
      RootStackParamList
    >;
  
  export function HomeScreen({
    navigation,
  }: HomeScreenProps) {
    const { t, i18n } = useTranslation();
  
    const {
      snapshot,
      isInitialLoading,
      isRefreshing,
      error,
      refreshError,
      refreshErrorIsOffline,
      reload,
    } = useCatalog();

    const recentlyViewed =
      useRecentlyViewed();
  
    const [searchText, setSearchText] =
      useState('');
  
    const [
      searchExpanded,
      setSearchExpanded,
    ] = useState(false);
  
    const language: AppLanguage =
      i18n.resolvedLanguage?.startsWith('ar')
        ? 'ar'
        : 'en';
  
    const isArabic =
      language === 'ar';
  
    const trimmedSearchText =
      searchText.trim();
  
    const searchResults = useMemo(
      () =>
        snapshot
          ? sortProductsByFeatured(
              searchProducts(
                snapshot.products,
                searchText,
                language,
              ),
              language,
            )
          : [],
      [
        language,
        searchText,
        snapshot,
      ],
    );
  
    const featuredProducts = useMemo(
      () =>
        snapshot
          ? sortProductsByFeatured(
              snapshot.products.filter(
                product =>
                  product.isFeatured,
              ),
              language,
            )
          : [],
      [
        language,
        snapshot,
      ],
    );

    const recentProducts = useMemo(() => {
      if (!snapshot) {
        return [];
      }

      const productsByID = new Map(
        snapshot.products.map(product => [
          product.id,
          product,
        ]),
      );

      return recentlyViewed.productIDs
        .map(productID =>
          productsByID.get(productID),
        )
        .filter(
          (product): product is Product =>
            Boolean(product),
        )
        .slice(0, 8);
    }, [recentlyViewed.productIDs, snapshot]);
  
    if (
      isInitialLoading &&
      !snapshot
    ) {
      return (
        <SafeAreaView
          edges={[
            'top',
            'left',
            'right',
          ]}
          style={[
            styles.screen,
            isArabic
              ? styles.screenRTL
              : styles.screenLTR,
          ]}
        >
          <LoadingState
            title={t('data.loading')}
          />
        </SafeAreaView>
      );
    }
  
    if (!snapshot && error) {
      return (
        <SafeAreaView
          edges={[
            'top',
            'left',
            'right',
          ]}
          style={[
            styles.screen,
            isArabic
              ? styles.screenRTL
              : styles.screenLTR,
          ]}
        >
          <ErrorState
            title={t(
              'data.error.title',
            )}
            message={t(
              'data.error.general',
            )}
            retryTitle={t(
              'data.retry',
            )}
            onRetry={reload}
          />
        </SafeAreaView>
      );
    }
  
    if (!snapshot) {
      return (
        <SafeAreaView
          edges={[
            'top',
            'left',
            'right',
          ]}
          style={[
            styles.screen,
            isArabic
              ? styles.screenRTL
              : styles.screenLTR,
          ]}
        >
          <LoadingState
            title={t('data.loading')}
          />
        </SafeAreaView>
      );
    }
    const catalogSnapshot = snapshot;
    function openProduct(
      product: Product,
    ) {
      navigation.navigate(
        'ProductDetails',
        {
          productId: product.id,
        },
      );
    }
  
    function openCategory(
      categoryID: string,
    ) {
      navigation.navigate(
        'CategoryCatalog',
        {
          categoryId: categoryID,
        },
      );
    }
  
    function openQuickAdd(
      product: Product,
    ) {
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
    }
  
    async function openBanner(
      banner: Banner,
    ) {
      const destination =
        banner.destination;

      switch (destination.kind) {
        case 'product': {
          const productID =
            destination.id;

          const product =
            catalogSnapshot.products.find(
              item =>
                item.id === productID,
            );
  
          if (product) {
            openProduct(product);
          }
  
          break;
        }
  
        case 'category':
          openCategory(
            destination.id,
          );
          break;

        case 'external': {
          const externalURL =
            destination.url;

          const canOpen =
            await Linking.canOpenURL(
              externalURL,
            );

          if (canOpen) {
            await Linking.openURL(
              externalURL,
            );
          }
  
          break;
        }
  
        case 'none':
          break;
      }
    }
  
    return (
      <SafeAreaView
        edges={[
          'top',
          'left',
          'right',
        ]}
        style={[
          styles.screen,
          isArabic
            ? styles.screenRTL
            : styles.screenLTR,
        ]}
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
          showsVerticalScrollIndicator={
            false
          }
          refreshControl={
            <RefreshControl
              refreshing={
                isRefreshing
              }
              tintColor={
                colors.labnaGreen
              }
              colors={[
                colors.labnaGreen,
              ]}
              onRefresh={reload}
            />
          }
          contentContainerStyle={
            styles.scrollContent
          }
        >
          <HomeHeader
            searchText={searchText}
            onSearchTextChange={
              setSearchText
            }
            searchExpanded={
              searchExpanded
            }
            onExpandSearch={() => {
              setSearchExpanded(true);
            }}
            onCollapseSearch={() => {
              setSearchExpanded(false);
            }}
          />
  
          {trimmedSearchText ? (
            <SearchContent
              products={
                searchResults
              }
              emptyTitle={t(
                'search.empty.title',
              )}
              emptyMessage={t(
                'search.empty.message',
              )}
              clearTitle={t(
                'search.clear',
              )}
              resultsTitle={t(
                'search.results',
              )}
              onClear={() => {
                setSearchText('');
              }}
              onOpen={openProduct}
              onQuickAdd={
                openQuickAdd
              }
            />
          ) : (
            <>
              <BannerCarousel
                banners={
                  snapshot.banners
                }
                onBannerPress={
                  openBanner
                }
              />
  
              {snapshot.categories
                .length > 0 ? (
                <View
                  style={
                    styles.section
                  }
                >
                  <SectionTitle
                    title={t(
                      'home.categories',
                    )}
                  />
  
                  <ScrollView
                    horizontal
                    nestedScrollEnabled
                    showsHorizontalScrollIndicator={
                      false
                    }
                    contentContainerStyle={[
                      styles.categoryList,
  
                      isArabic
                        ? styles.rowRTL
                        : styles.rowLTR,
                    ]}
                  >
                    {snapshot.categories.map(
                      category => (
                        <View
                          key={
                            category.id
                          }
                          style={
                            styles.categoryCard
                          }
                        >
                          <CategoryCard
                            category={
                              category
                            }
                            onPress={() => {
                              openCategory(
                                category.id,
                              );
                            }}
                          />
                        </View>
                      ),
                    )}
                  </ScrollView>
                </View>
              ) : null}

              {recentProducts.length > 0 ? (
                <View
                  testID="recentlyViewed.section"
                  style={styles.recentSection}
                >
                  <View style={styles.recentHeading}>
                    <Text
                      style={[
                        styles.sectionTitle,
                        styles.recentTitle,
                      ]}
                    >
                      {t('recentlyViewed.title')}
                    </Text>

                    <Pressable
                      accessibilityRole="button"
                      testID="recentlyViewed.viewAll"
                      onPress={() => {
                        navigation.navigate(
                          'RecentlyViewed',
                        );
                      }}
                      style={({ pressed }) => [
                        styles.viewAllButton,
                        pressed
                          ? styles.viewAllPressed
                          : undefined,
                      ]}
                    >
                      <Text style={styles.viewAllText}>
                        {t(
                          'recentlyViewed.viewAll',
                        )}
                      </Text>
                    </Pressable>
                  </View>

                  <ScrollView
                    horizontal
                    nestedScrollEnabled
                    showsHorizontalScrollIndicator={
                      false
                    }
                    contentContainerStyle={[
                      styles.recentList,
                      isArabic
                        ? styles.rowRTL
                        : styles.rowLTR,
                    ]}
                  >
                    {recentProducts.map(product => (
                      <View
                        key={product.id}
                        style={styles.recentCard}
                      >
                        <ProductCard
                          product={product}
                          onOpen={() => {
                            openProduct(product);
                          }}
                          onQuickAdd={() => {
                            openQuickAdd(product);
                          }}
                        />
                      </View>
                    ))}
                  </ScrollView>
                </View>
              ) : null}
  
              <View style={styles.section}>
                <SectionTitle
                  title={t(
                    'home.featured',
                  )}
                />
  
                <ProductGrid
                  products={
                    featuredProducts
                  }
                  onOpen={openProduct}
                  onQuickAdd={
                    openQuickAdd
                  }
                />
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }
  
  type SearchContentProps = {
    products: Product[];
  
    emptyTitle: string;
    emptyMessage: string;
    clearTitle: string;
    resultsTitle: string;
  
    onClear: () => void;
  
    onOpen: (
      product: Product,
    ) => void;
  
    onQuickAdd: (
      product: Product,
    ) => void;
  };
  
  function SearchContent({
    products,
    emptyTitle,
    emptyMessage,
    clearTitle,
    resultsTitle,
    onClear,
    onOpen,
    onQuickAdd,
  }: SearchContentProps) {
    if (!products.length) {
      return (
        <View style={styles.emptySearch}>
          <EmptyState
            title={emptyTitle}
            message={emptyMessage}
            icon="search-outline"
            actionTitle={clearTitle}
            onAction={onClear}
          />
        </View>
      );
    }
  
    return (
      <View style={styles.section}>
        <SectionTitle
          title={resultsTitle}
        />
  
        <ProductGrid
          products={products}
          onOpen={onOpen}
          onQuickAdd={onQuickAdd}
        />
      </View>
    );
  }
  
  type SectionTitleProps = {
    title: string;
  };
  
  function SectionTitle({
    title,
  }: SectionTitleProps) {
    return (
      <Text style={styles.sectionTitle}>
        {title}
      </Text>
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
  
    scrollContent: {
      paddingTop: spacing.medium,
      paddingBottom:
        spacing.extraLarge,
      gap: spacing.extraLarge,
    },
  
    section: {
      gap: spacing.medium,
      paddingHorizontal:
        spacing.large,
    },

    recentSection: {
      gap: spacing.medium,
    },

    recentHeading: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: spacing.medium,
      paddingHorizontal: spacing.large,
    },

    recentTitle: {
      width: 'auto',
      flex: 1,
    },

    viewAllButton: {
      minHeight: sizes.minimumTouchTarget,
      flexShrink: 0,
      justifyContent: 'center',
    },

    viewAllPressed: {
      opacity: 0.65,
    },

    viewAllText: {
      ...typography.headline,
      color: colors.labnaGreen,
      textAlign: 'auto',
    },

    recentList: {
      gap: spacing.medium,
      paddingHorizontal: spacing.large,
    },

    recentCard: {
      width: sizes.recentlyViewedCardWidth,
    },

  sectionTitle: {
    ...typography.brand,
    width: '100%',
    color: colors.labnaInk,
    textAlign: 'auto',
  },
  
    categoryList: {
      gap: spacing.medium,
    },
  
    categoryCard: {
      width:
        sizes.categoryCardWidth,
    },
  
    rowLTR: {
      flexDirection: 'row',
    },
  
  rowRTL: {
    flexDirection: 'row',
  },
  
    emptySearch: {
      minHeight: 330,
      marginHorizontal:
        spacing.large,
  
      overflow: 'hidden',
      borderRadius: 24,
    },
  
  });
