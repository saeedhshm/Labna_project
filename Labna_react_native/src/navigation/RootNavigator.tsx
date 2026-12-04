import React from 'react';

import {
  Ionicons,
} from '@react-native-vector-icons/ionicons/static';

import {
  createNavigationContainerRef,
  NavigationContainer,

} from '@react-navigation/native';

import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import {
  StyleSheet,
  View,
} from 'react-native';


import {
  useTranslation,
} from 'react-i18next';

import {
  colors,
  typography,
} from '@src/theme';

import {
  isRTL,
  type AppLanguage,
} from '@src/i18n';

import {
  labnaNavigationTheme,
} from './navigationTheme';

import {
  DeepLinkCoordinator,
} from './DeepLinkCoordinator';

import type {
  CartStackParamList,
  CatalogStackParamList,
  HomeStackParamList,
  MainTabParamList,
  MoreStackParamList,
  RootStackParamList,
} from './navigationTypes';

import {
  HomeScreen,
} from '@src/features/home/screens';

import {
  CatalogTabScreen,
  CatalogProductDetailsScreen,
  CategoryCatalogScreen,
  HomeProductDetailsScreen,
  MoreProductDetailsScreen,
  QuickAddScreen,
} from '@src/features/catalog/screens';

import {
  useCart,
} from '@src/features/cart';

import {
  CartScreen,
} from '@src/features/cart/screens';

import {
  CheckoutReviewScreen,
  OrderSuccessScreen,
} from '@src/features/checkout/screens';

import {
  AboutScreen,
  ContactScreen,
  MoreScreen,
} from '@src/features/more/screens';

import {
  AccountScreen,
  ChangePasswordScreen,
  EditProfileScreen,
} from '@src/features/auth/screens';

import {
  AddressFormScreen,
  AddressesScreen,
} from '@src/features/addresses/screens';

import {
  OrderDetailScreen,
  OrdersScreen,
} from '@src/features/orders/screens';

import {
  FavoritesScreen,
  HomeRecentlyViewedScreen,
  RecentlyViewedScreen,
} from '@src/features/favorites/screens';

import {
  BranchDetailScreen,
  BranchesScreen,
} from '@src/features/branches/screens';

const RootStack =
  createNativeStackNavigator<RootStackParamList>();

const navigationRef =
  createNavigationContainerRef<RootStackParamList>();

const MainTab =
  createBottomTabNavigator<MainTabParamList>();

const HomeStack =
  createNativeStackNavigator<HomeStackParamList>();

const CatalogStack =
  createNativeStackNavigator<CatalogStackParamList>();

const CartStack =
  createNativeStackNavigator<CartStackParamList>();

const MoreStack =
  createNativeStackNavigator<MoreStackParamList>();

let selectedMainTab: keyof MainTabParamList =
  'HomeTab';

type TabBarIconProps = {
  color: string;
  size: number;
  focused: boolean;
};

type IoniconName = React.ComponentProps<
  typeof Ionicons
>['name'];

/**
 * Builds a tab bar icon renderer outside of the navigator
 * so React does not see a new component type on every render.
 */
function createTabBarIcon(
  activeName: IoniconName,
  inactiveName: IoniconName,
) {
  return function TabBarIcon({
    color,
    size,
    focused,
  }: TabBarIconProps) {
    return (
      <Ionicons
        name={
          focused ? activeName : inactiveName
        }
        color={color}
        size={size}
      />
    );
  };
}

const renderHomeTabIcon = createTabBarIcon(
  'home',
  'home-outline',
);

const renderCatalogTabIcon = createTabBarIcon(
  'grid',
  'grid-outline',
);

const renderCartTabIcon = createTabBarIcon(
  'bag',
  'bag-outline',
);

const renderMoreTabIcon = createTabBarIcon(
  'ellipsis-horizontal',
  'ellipsis-horizontal',
);

function HomeNavigator() {
  const { t } = useTranslation();

  return (
    <HomeStack.Navigator
      screenOptions={
        stackScreenOptions
      }
    >
      <HomeStack.Screen
        name="Home"
        component={HomeScreen}
        options={{
          headerShown: false,
        }}
      />

      <HomeStack.Screen
        name="CategoryCatalog"
        component={CategoryCatalogScreen}
        options={{
          title: t('catalog.title'),
          headerLargeTitle: true,
        }}
      />

      <HomeStack.Screen
        name="ProductDetails"
        component={HomeProductDetailsScreen}
        options={{
          title: '',
          headerLargeTitle: false,
        }}
      />

      <HomeStack.Screen
        name="RecentlyViewed"
        component={HomeRecentlyViewedScreen}
        options={{
          title: t('recentlyViewed.title'),
          headerLargeTitle: true,
        }}
      />
    </HomeStack.Navigator>
  );
}

function CatalogNavigator() {
  const { t } = useTranslation();

  return (
    <CatalogStack.Navigator
      screenOptions={stackScreenOptions}
    >
      <CatalogStack.Screen
        name="Catalog"
        component={CatalogTabScreen}
        options={{
          title: t('catalog.title'),
          headerLargeTitle: true,
        }}
      />

      <CatalogStack.Screen
        name="ProductDetails"
        component={
          CatalogProductDetailsScreen
        }
        options={{
          title: '',
          headerLargeTitle: false,
        }}
      />
    </CatalogStack.Navigator>
  );
}

function CartNavigator() {
  const { t } = useTranslation();

  return (
    <CartStack.Navigator
      screenOptions={stackScreenOptions}
    >
      <CartStack.Screen
        name="Cart"
        component={CartScreen}
        options={{
          title: t('cart.title'),
          headerLargeTitle: true,
        }}
      />

      <CartStack.Screen
        name="CheckoutReview"
        component={CheckoutReviewScreen}
        options={{
          title: t('checkout.title'),
        }}
      />

      <CartStack.Screen
        name="OrderSuccess"
        component={OrderSuccessScreen}
        options={{
          title: t('success.title'),
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      />
    </CartStack.Navigator>
  );
}

function MoreNavigator() {
  const { t } = useTranslation();

  return (
    <MoreStack.Navigator
      screenOptions={stackScreenOptions}
    >
      <MoreStack.Screen
        name="More"
        component={MoreScreen}
        options={{
          title: t('more.title'),
          headerLargeTitle: true,
        }}
      />

      <MoreStack.Screen
        name="Account"
        component={AccountScreen}
        options={{
          title: t('account.title'),
        }}
      />

      <MoreStack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{
          title: t('account.editProfile'),
          headerBackVisible: false,
        }}
      />

      <MoreStack.Screen
        name="Addresses"
        component={AddressesScreen}
        options={{
          title: t('addresses.title'),
          headerLargeTitle: true,
        }}
      />

      <MoreStack.Screen
        name="AddressForm"
        component={AddressFormScreen}
        options={{
          presentation: 'formSheet',
          headerBackVisible: false,
          title: '',
        }}
      />

      <MoreStack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
        options={{
          title: t('account.changePassword'),
        }}
      />

      <MoreStack.Screen
        name="Orders"
        component={OrdersScreen}
        options={{
          title: t('orders.title'),
          headerLargeTitle: true,
        }}
      />

      <MoreStack.Screen
        name="OrderDetail"
        component={OrderDetailScreen}
        options={{
          title: t('orders.detail.title'),
        }}
      />

      <MoreStack.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          title: t('favorites.title'),
          headerLargeTitle: true,
        }}
      />

      <MoreStack.Screen
        name="RecentlyViewed"
        component={RecentlyViewedScreen}
        options={{
          title: t('recentlyViewed.title'),
          headerLargeTitle: true,
        }}
      />

      <MoreStack.Screen
        name="ProductDetails"
        component={MoreProductDetailsScreen}
        options={{
          title: '',
          headerLargeTitle: false,
        }}
      />

      <MoreStack.Screen
        name="About"
        component={AboutScreen}
        options={{
          title: t('more.aboutLabna'),
        }}
      />

      <MoreStack.Screen
        name="Branches"
        component={BranchesScreen}
        options={{
          title: t('more.branches'),
        }}
      />

      <MoreStack.Screen
        name="BranchDetail"
        component={BranchDetailScreen}
        options={{
          title: '',
        }}
      />

      <MoreStack.Screen
        name="Contact"
        component={ContactScreen}
        options={{
          title: t('more.contact'),
        }}
      />
    </MoreStack.Navigator>
  );
}

function MainTabNavigator() {
  const { t } = useTranslation();
  const { totalQuantity } = useCart();

  return (
    <MainTab.Navigator
      initialRouteName={selectedMainTab}
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor:
          colors.labnaGreen,

        tabBarInactiveTintColor:
          colors.labnaMuted,

        tabBarHideOnKeyboard: true,

        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.labnaBorder,
        },

        tabBarLabelStyle: {
          ...typography.caption,
        },
      }}
    >
      <MainTab.Screen
        name="HomeTab"
        component={HomeNavigator}
        options={{
          title: t('tab.home'),
          tabBarIcon: renderHomeTabIcon,
        }}
      />

      <MainTab.Screen
        name="CatalogTab"
        component={CatalogNavigator}
        options={{
          title: t('tab.products'),
          tabBarIcon: renderCatalogTabIcon,
        }}
      />

      <MainTab.Screen
        name="CartTab"
        component={CartNavigator}
        options={{
          title: t('tab.cart'),
          tabBarIcon: renderCartTabIcon,

          tabBarBadge:
            totalQuantity > 0
              ? totalQuantity
              : undefined,
        }}
      />

      <MainTab.Screen
        name="MoreTab"
        component={MoreNavigator}
        options={{
          title: t('tab.more'),
          tabBarIcon: renderMoreTabIcon,
        }}
      />
    </MainTab.Navigator>
  );
}

export function RootNavigator() {
  const { i18n } = useTranslation();
  const [navigationReady, setNavigationReady] =
    React.useState(false);

  const language: AppLanguage =
    i18n.resolvedLanguage?.startsWith('ar')
      ? 'ar'
      : 'en';

  const direction = isRTL(language)
    ? 'rtl'
    : 'ltr';

  React.useEffect(() => {
    setNavigationReady(false);
  }, [language]);

  return (
    <View
      style={[
        styles.navigationRoot,
        direction === 'rtl'
          ? styles.navigationRootRTL
          : styles.navigationRootLTR,
      ]}
    >
      <DeepLinkCoordinator
        navigationRef={navigationRef}
        navigationReady={navigationReady}
      />

      <NavigationContainer
        key={language}
        ref={navigationRef}
        direction={direction}
        theme={labnaNavigationTheme}
        onReady={() => {
          setNavigationReady(true);
        }}
        onStateChange={state => {
          const rootRoute =
            state?.routes[state.index];
          const tabState = rootRoute?.state;
          const tabRoute =
            tabState?.routes[
              tabState.index ?? 0
            ];

          if (
            tabRoute &&
            isMainTabName(tabRoute.name)
          ) {
            selectedMainTab = tabRoute.name;
          }
        }}
      >
        <RootStack.Navigator
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: colors.white,
            },
          }}
        >
          <RootStack.Screen
            name="MainTabs"
            component={MainTabNavigator}
          />
          <RootStack.Screen
            name="QuickAdd"
            component={QuickAddScreen}
            options={{
              headerShown: true,
              headerBackVisible: false,
              presentation: 'formSheet',
              sheetAllowedDetents: [0.5, 1],
              sheetInitialDetentIndex: 0,
              sheetGrabberVisible: true,
              headerTintColor:
                colors.labnaGreen,
              headerTitleStyle: {
                ...typography.headline,
                color: colors.labnaInk,
              },
              headerShadowVisible: false,
            }}
          />
        </RootStack.Navigator>
      </NavigationContainer>
    </View>
  );
}

function isMainTabName(
  value: string,
): value is keyof MainTabParamList {
  return (
    value === 'HomeTab' ||
    value === 'CatalogTab' ||
    value === 'CartTab' ||
    value === 'MoreTab'
  );
}

const stackScreenOptions = {
  headerTintColor: colors.labnaGreen,

  headerTitleStyle: {
    ...typography.headline,
    color: colors.labnaInk,
  },

  headerLargeTitleStyle: {
    ...typography.largeTitle,
    color: colors.labnaInk,
  },

  headerStyle: {
    backgroundColor: colors.white,
  },

  headerShadowVisible: false,
} as const;

const styles = StyleSheet.create({
  navigationRoot: {
    flex: 1,
  },

  navigationRootLTR: {
    direction: 'ltr',
  },

  navigationRootRTL: {
    direction: 'rtl',
  },

  topInset: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.labnaGreen,
  },
});
