import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  AccessibilityInfo,
  AppState,
  FlatList,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import type {
  AppStateStatus,
  ListRenderItemInfo,
} from 'react-native';

import {
  animations,
  colors,
  spacing,
} from '@src/theme';

import {
  ProductImage,
} from './ProductImage';

const GALLERY_ASPECT_RATIO = 1.12;
const GALLERY_MINIMUM_HEIGHT = 330;

type GalleryImage = {
  id: string;
  url: string | null;
};

type ProductImageGalleryProps = {
  imageURLs: string[];
};

export function ProductImageGallery({
  imageURLs,
}: ProductImageGalleryProps) {
  const { width } = useWindowDimensions();

  const images: GalleryImage[] =
    imageURLs.length
      ? imageURLs.map((url, index) => ({
          id: `${index}-${url}`,
          url,
        }))
      : [
          {
            id: 'unavailable',
            url: null,
          },
        ];

  const listRef =
    useRef<FlatList<GalleryImage>>(null);

  const [selectedIndex, setSelectedIndex] =
    useState(0);

  const [reduceMotion, setReduceMotion] =
    useState(false);

  const [appState, setAppState] =
    useState<AppStateStatus>(
      (AppState.currentState ??
        'active') as AppStateStatus,
    );

  const galleryHeight = Math.max(
    GALLERY_MINIMUM_HEIGHT,
    width / GALLERY_ASPECT_RATIO,
  );

  useEffect(() => {
    AccessibilityInfo
      .isReduceMotionEnabled()
      .then(setReduceMotion);

    const reduceMotionSubscription =
      AccessibilityInfo.addEventListener(
        'reduceMotionChanged',
        setReduceMotion,
      );

    const appStateSubscription =
      AppState.addEventListener(
        'change',
        setAppState,
      );

    return () => {
      reduceMotionSubscription.remove();
      appStateSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (
      imageURLs.length <= 1 ||
      reduceMotion ||
      appState !== 'active'
    ) {
      return;
    }

    const timer = setTimeout(() => {
      const nextIndex =
        (selectedIndex + 1) %
        imageURLs.length;

      setSelectedIndex(nextIndex);

      listRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
      });
    }, animations.bannerInterval);

    return () => {
      clearTimeout(timer);
    };
  }, [
    appState,
    imageURLs.length,
    reduceMotion,
    selectedIndex,
  ]);

  useEffect(() => {
    const nextIndex = Math.min(
      selectedIndex,
      images.length - 1,
    );

    if (nextIndex !== selectedIndex) {
      setSelectedIndex(nextIndex);
    }
  }, [images.length, selectedIndex]);

  function renderImage({
    item,
    index,
  }: ListRenderItemInfo<GalleryImage>) {
    return (
      <View
        testID={`productDetails.image.${index}`}
        style={{
          width,
          height: galleryHeight,
        }}
      >
        <ProductImage
          url={item.url}
          aspectRatio={GALLERY_ASPECT_RATIO}
        />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          height: galleryHeight,
        },
      ]}
    >
      <FlatList
        ref={listRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        data={images}
        keyExtractor={image => image.id}
        renderItem={renderImage}
        onMomentumScrollEnd={event => {
          const horizontalOffset = Math.abs(
            event.nativeEvent.contentOffset.x,
          );

          setSelectedIndex(
            Math.min(
              images.length - 1,
              Math.max(
                0,
                Math.round(
                  horizontalOffset / width,
                ),
              ),
            ),
          );
        }}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        onScrollToIndexFailed={info => {
          listRef.current?.scrollToOffset({
            offset: info.index * width,
            animated: true,
          });
        }}
      />

      {imageURLs.length > 1 ? (
        <View
          pointerEvents="none"
          style={styles.pageIndicator}
        >
          {imageURLs.map((url, index) => (
            <View
              key={`${index}-${url}`}
              style={[
                styles.pageDot,
                index === selectedIndex
                  ? styles.pageDotSelected
                  : styles.pageDotResting,
              ]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: colors.cream40,
  },

  pageIndicator: {
    position: 'absolute',
    right: 0,
    bottom: spacing.medium,
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.small,
  },

  pageDot: {
    height: 7,
    borderRadius: 4,
  },

  pageDotSelected: {
    width: 7,
    backgroundColor: colors.white,
  },

  pageDotResting: {
    width: 7,
    backgroundColor: colors.white94,
    opacity: 0.55,
  },
});
