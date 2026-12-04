import React from 'react';
  
  import {
    Keyboard,
    Pressable,
    StyleSheet,
    View,
  } from 'react-native';
  
  import {
    Ionicons,
  } from '@react-native-vector-icons/ionicons/static';
  
  import {
    useTranslation,
  } from 'react-i18next';
  
  import {
    LabnaLogo,
  } from '@src/components/brand';
  
  import {
    LabnaSearchField,
  } from '@src/components/forms';
  
  import {
    colors,
    sizes,
    spacing,
  } from '@src/theme';
  
  type HomeHeaderProps = {
    searchText: string;
  
    onSearchTextChange: (
      value: string,
    ) => void;
  
    searchExpanded: boolean;
  
    onExpandSearch: () => void;
  
    onCollapseSearch: () => void;
  };
  
  export function HomeHeader({
    searchText,
    onSearchTextChange,
    searchExpanded,
    onExpandSearch,
    onCollapseSearch,
  }: HomeHeaderProps) {
    const { t, i18n } = useTranslation();

    const isArabic =
      i18n.resolvedLanguage?.startsWith('ar');
  
    function closeSearch() {
      Keyboard.dismiss();
      onSearchTextChange('');
      onCollapseSearch();
    }
  
    return (
      <View style={styles.header}>
        {searchExpanded ? (
          isArabic ? (
            <>
              <CloseButton
                label={t('action.close')}
                onPress={closeSearch}
              />
              <LabnaSearchField
                value={searchText}
                autoFocus
                onChangeText={onSearchTextChange}
              />
            </>
          ) : (
            <>
              <LabnaSearchField
                value={searchText}
                autoFocus
                onChangeText={onSearchTextChange}
              />
              <CloseButton
                label={t('action.close')}
                onPress={closeSearch}
              />
            </>
          )
        ) : (
          isArabic ? (
            <>
              <SearchButton
                label={t('search.prompt')}
                onPress={onExpandSearch}
              />
              <View style={styles.spacer} />
              <LabnaLogo />
            </>
          ) : (
            <>
              <LabnaLogo />
              <View style={styles.spacer} />
              <SearchButton
                label={t('search.prompt')}
                onPress={onExpandSearch}
              />
            </>
          )
        )}
      </View>
    );
  }

  type HeaderButtonProps = {
    label: string;
    onPress: () => void;
  };

  function SearchButton({
    label,
    onPress,
  }: HeaderButtonProps) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        testID="home.search.open"
        hitSlop={4}
        onPress={onPress}
        style={headerButtonStyle}
      >
        <Ionicons
          accessible={false}
          name="search"
          size={21}
          color={colors.labnaInk}
        />
      </Pressable>
    );
  }

  function CloseButton({
    label,
    onPress,
  }: HeaderButtonProps) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        hitSlop={4}
        onPress={onPress}
        style={headerButtonStyle}
      >
        <Ionicons
          accessible={false}
          name="close"
          size={22}
          color={colors.labnaInk}
        />
      </Pressable>
    );
  }

  function headerButtonStyle({
    pressed,
  }: {
    pressed: boolean;
  }) {
    return [
      styles.circleButton,
      pressed
        ? styles.circleButtonPressed
        : undefined,
    ];
  }
  
  const styles = StyleSheet.create({
  header: {
      width: '100%',
      minHeight:
        sizes.buttonMinimumHeight,
  
    alignItems: 'center',
    flexDirection: 'row',
    direction: 'ltr',
    gap: spacing.small,
  
      paddingHorizontal: spacing.large,
    },
  
    spacer: {
      flex: 1,
    },
  
    circleButton: {
      width: sizes.minimumTouchTarget,
      height: sizes.minimumTouchTarget,
  
      alignItems: 'center',
      justifyContent: 'center',
  
      borderRadius:
        sizes.minimumTouchTarget / 2,
  
      borderWidth: 1,
      borderColor: colors.labnaBorder,
  
      backgroundColor: colors.white,
    },
  
    circleButtonPressed: {
      opacity: 0.82,
  
      transform: [
        {
          scale: 0.98,
        },
      ],
    },
  });
