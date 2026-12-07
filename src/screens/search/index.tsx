import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FlatList,
  Image,
  ImageBackground,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

import { AppText } from '../../components';
import { STORAGE_KEYS } from '../../constants/storage';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import {
  clearQuerySuggestion,
  clearRecentSearchRequest,
  clearSearchResult,
  getExploreServiceRequest,
  getPopularSearchRequest,
  getQuerySuggestionRequest,
  getRecentSearchRequest,
  getSearchResultRequest,
  saveRecentSearchLocally,
} from '../../redux/slices/searchSlice';
import { getPackageDetailsRequest } from '../../redux/slices/packageSlice';
import { getServiceFullDetailsRequest } from '../../redux/slices/serviceSlice';
import type {
  ExploreServiceItem,
  SearchResultPackageItem,
} from '../../redux/slices/searchSlice';
import { NavigationProp } from '../../routes';
import { COLORS } from '../../themes';
import { getStorageValue } from '../../utility/asyncstorage';
import { styles } from './styles';
import {
  arrowLeft as ArrowLeft,
  closeSquare as CloseSquare,
  search as SearchIcon,
  timer as TimerIcon,
  trendUp as TrendUp,
  primaryTrend as PrimaryTrend,
} from '../../assets/svg';
import FallbackImg from '../../assets/fallbackImg.png';

const packageImages = {
  deepClean: require('../../assets/serviceI.png'),
  standardClean: require('../../assets/serviceII.png'),
};

const PACKAGE_PAGE_SIZE = 4;

type PackageItem = {
  actualPrice?: number;
  id: string | number;
  image: ImageSourcePropType | string;
  monthSubscription?: boolean;
  name?: string;
  rating?: number;
  reviewCount?: number;
  startingPrice?: number;
  title?: string;
  mostBooked?: boolean;
  subscription?: boolean;
};

const basePackages: PackageItem[] = [
  { id: 'deep-1', title: 'Deep Home Cleaning', image: packageImages.deepClean },
  {
    id: 'standard-1',
    title: 'Standard cleaning',
    image: packageImages.standardClean,
  },
  { id: 'deep-2', title: 'Deep Home Cleaning', image: packageImages.deepClean },
  {
    id: 'standard-2',
    title: 'Standard cleaning',
    image: packageImages.standardClean,
  },
];

const ServiceSeparator = () => <View style={styles.serviceSeparator} />;

const Search: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const inputRef = useRef<TextInput>(null);
  const canLoadMoreRef = useRef(false);
  const {
    exploreServices,
    popularSearches,
    querySuggestion,
    recentSearches,
    searchResult,
  } = useAppSelector(state => state.search);
  const [searchText, setSearchText] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [hasAccessToken, setHasAccessToken] = useState(false);
  const [visiblePackageCount, setVisiblePackageCount] =
    useState(PACKAGE_PAGE_SIZE);

  const trimmedSearch = searchText.trim();
  const hasSearch = trimmedSearch.length > 0;
  const isSubmitted = submittedSearch.length > 0;
  const activeExploreServices = isSubmitted
    ? searchResult.services
    : hasSearch
    ? querySuggestion.services
    : exploreServices;
  const activeCategories = isSubmitted
    ? searchResult.categories
    : querySuggestion.categories;
  const activePackages = isSubmitted
    ? searchResult.packages
    : hasSearch
    ? querySuggestion.packages
    : basePackages;
  const activeSuggestions = querySuggestion.suggestions;
  const hasExploreServices = activeExploreServices.length > 0;
  const hasPopularSearches = popularSearches.length > 0;
  const hasRecentSearches = recentSearches.length > 0;
  const hasActiveCategories = activeCategories.length > 0;
  const hasActivePackages = activePackages.length > 0;
  const hasActiveSuggestions = activeSuggestions.length > 0;
  const resultTitle = submittedSearch || trimmedSearch;
  const visiblePackages = useMemo(
    () => activePackages.slice(0, visiblePackageCount),
    [activePackages, visiblePackageCount],
  );
  const hasMorePackages = visiblePackageCount < activePackages.length;

  useEffect(() => {
    setVisiblePackageCount(PACKAGE_PAGE_SIZE);
    canLoadMoreRef.current = false;
  }, [isSubmitted, submittedSearch, trimmedSearch]);

  useEffect(() => {
    if (trimmedSearch.length >= 1 && !isSubmitted) {
      dispatch(getQuerySuggestionRequest({ search: trimmedSearch }));
      return;
    }

    if (trimmedSearch.length < 1) {
      dispatch(clearQuerySuggestion());
    }
  }, [dispatch, isSubmitted, trimmedSearch]);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      dispatch(getPopularSearchRequest());
      dispatch(getExploreServiceRequest());

      const checkAccessToken = async () => {
        const accessToken = await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN);
        const hasToken = Boolean(accessToken?.trim());

        if (isActive) {
          setHasAccessToken(hasToken);
        }

        if (hasToken) {
          dispatch(getRecentSearchRequest());
        }
      };

      checkAccessToken();

      return () => {
        isActive = false;
      };
    }, [dispatch]),
  );

  const saveRecentSearch = useCallback(
    (value: string | undefined) => {
      const normalizedValue = value?.trim();

      if (normalizedValue) {
        dispatch(saveRecentSearchLocally(normalizedValue));
      }
    },
    [dispatch],
  );

  const selectSearch = (value: string) => {
    submitSearch(value);
  };

  const clearRecentSearches = () => {
    dispatch(clearRecentSearchRequest());
  };

  const submitSearch = (value = trimmedSearch) => {
    const normalizedValue = value.trim();

    if (!normalizedValue) {
      return;
    }

    saveRecentSearch(normalizedValue);
    setSearchText(normalizedValue);
    setSubmittedSearch(normalizedValue);
    dispatch(getSearchResultRequest({ search: normalizedValue }));
  };

  const clearSearch = () => {
    setSearchText('');
    setSubmittedSearch('');
    dispatch(clearQuerySuggestion());
    dispatch(clearSearchResult());
    inputRef.current?.focus();
  };

  const loadMorePackages = () => {
    if (!canLoadMoreRef.current || !hasMorePackages) {
      return;
    }

    canLoadMoreRef.current = false;
    setVisiblePackageCount(currentCount =>
      Math.min(currentCount + PACKAGE_PAGE_SIZE, activePackages.length),
    );
  };

  const openServiceDetails = useCallback(
    (serviceId: ExploreServiceItem['serviceId'], serviceName?: string) => {
      saveRecentSearch(serviceName);
      if (serviceId !== undefined && serviceId !== null) {
        dispatch(
          getServiceFullDetailsRequest({
            serviceId,
            sourceSearch: serviceName,
            openedFromSuggestion: true,
          }),
        );
      }
      navigation.navigate('serviceDetails', { serviceId });
    },
    [dispatch, navigation, saveRecentSearch],
  );

  const openCategoryServiceDetails = useCallback(
    (serviceId?: string, name?: string) => {
      saveRecentSearch(name);
      if (serviceId !== undefined && serviceId !== null) {
        dispatch(
          getServiceFullDetailsRequest({
            serviceId,
            sourceSearch: name,
            openedFromSuggestion: true,
          }),
        );
      }
      navigation.navigate('serviceDetails', {
        serviceId,
        categoryName: name,
      });
    },
    [dispatch, navigation, saveRecentSearch],
  );

  const renderTrendChip = (label: string, index: number) => (
    <Pressable
      key={`${label}-${index}`}
      style={styles.trendChip}
      onPress={() => selectSearch(label)}
    >
      <AppText
        size={12}
        color={COLORS.primary}
        numberOfLines={1}
        style={{ maxWidth: '95%' }}
      >
        {label}
      </AppText>
      <PrimaryTrend height={14} width={14} style={styles.trendIcon} />
    </Pressable>
  );

  const renderCategoryChip = (item: any, index: number) => (
    <Pressable
      key={`${item.id}-${index}`}
      style={styles.trendChip}
      onPress={() => {
        // selectSearch(item.name)
        console.log('category detail:', item);
        openCategoryServiceDetails(item.serviceId, item.name);
      }}
    >
      <AppText
        size={12}
        color={COLORS.primary}
        numberOfLines={1}
        style={{ maxWidth: '95%' }}
      >
        {item.name}
      </AppText>
      <PrimaryTrend height={14} width={14} style={styles.trendIcon} />
    </Pressable>
  );

  const renderPackage = ({
    item,
  }: {
    item: PackageItem | SearchResultPackageItem;
  }) => {
    const packageImage =
      typeof item.image === 'string' ? { uri: item.image } : item.image;
    const packageName = 'title' in item && item.title ? item.title : item.name;
    const rating = item.rating ?? 4.8;
    const reviewCount = item.reviewCount ?? 2400;
    const startingPrice = item.startingPrice ?? 40;
    const actualPrice = item.actualPrice ?? 100;
    const hasMostBooked = 'mostBooked' in item && item.mostBooked;
    const hasSubscription =
      ('subscription' in item && item.subscription) || item.monthSubscription;

    return (
      <Pressable
        style={styles.packageCard}
        onPress={() => {
          saveRecentSearch(packageName);
          dispatch(
            getPackageDetailsRequest({
              packageId: item.id,
              sourceSearch: packageName,
              openedFromSuggestion: true,
            }),
          );
          navigation.navigate('packageDetails', {
            id: String(item.id),
          });
        }}
      >
        <View style={styles.packageImageWrap}>
          <View style={styles.packageImageClip}>
            {item.image ? (
              <Image source={packageImage} style={styles.packageImage} />
            ) : (
              <View style={styles.packageImageFallback}>
                <Image
                  source={FallbackImg}
                  style={styles.packageFallbackImage}
                  resizeMode="contain"
                />
              </View>
            )}
            {hasSubscription ? (
              <View style={styles.subscriptionStrip}>
                <ImageBackground
                  source={require('../../assets/subscribeBanner.png')}
                  style={styles.imgStyle}
                  imageStyle={styles.imgRadius}
                  resizeMode="cover"
                >
                  <AppText
                    weight="bold"
                    numberOfLines={1}
                    size={10}
                    color={COLORS.white}
                  >
                    Monthly subscription
                  </AppText>
                </ImageBackground>
              </View>
            ) : null}
          </View>
          {hasMostBooked ? (
            <View style={styles.bookedContainer}>
              <Image
                source={require('../../assets/rectangle.png')}
                style={styles.bookedBadge}
              />
              <View style={styles.mostBookedBadge}>
                <AppText weight={'medium'} size={10} color={'#E8E8E8'}>
                  Most booked
                </AppText>
              </View>
            </View>
          ) : null}
        </View>
        <AppText
          weight="medium"
          size={14}
          style={styles.packageTitle}
          numberOfLines={1}
        >
          {packageName}
        </AppText>
        <View style={styles.ratingRow}>
          <AppText size={13} color="#FDBA12">
            ★
          </AppText>
          <AppText size={11} color={COLORS.darkBlack} style={styles.ratingText}>
            {rating}
          </AppText>
          <AppText size={10} color={COLORS.grey}>
            ({reviewCount} reviews)
          </AppText>
        </View>
        <AppText size={10} color={COLORS.grey} style={styles.startsFrom}>
          Starts from
        </AppText>
        <View style={styles.priceRow}>
          <View style={styles.priceTextRow}>
            <AppText weight="semibold" size={16} color={COLORS.liteBlack}>
              AED {startingPrice}
            </AppText>
            <AppText size={10} color={COLORS.grey} style={styles.oldPrice}>
              AED {actualPrice}
            </AppText>
          </View>
          {/* <Pressable style={styles.addButton}>
            <AppText size={20} color={COLORS.primary} style={styles.addText}>
              +
            </AppText>
          </Pressable> */}
        </View>
      </Pressable>
    );
  };

  const renderService = ({ item }: { item: ExploreServiceItem }) => (
    <View style={styles.serviceCard}>
      <Pressable
        style={styles.serviceItem}
        onPress={() => {
          openServiceDetails(item.serviceId, item.serviceName);
        }}
      >
        <View style={styles.serviceTile}>
          {/* Icon floats above the white tile (Figma: top -18.5px, centered). */}
          <View style={styles.serviceIconWrap}>
            <Image
              source={
                item.serviceImage ? { uri: item.serviceImage } : FallbackImg
              }
              style={styles.serviceIcon}
              resizeMode="contain"
            />
          </View>
        </View>
      </Pressable>
      <AppText
        size={12}
        color={COLORS.black1}
        style={styles.serviceTitle}
        numberOfLines={1}
      >
        {item.serviceName}
      </AppText>
    </View>
  );

  const renderSuggestions = () => (
    <View style={styles.suggestionContainer}>
      {hasSearch && !isSubmitted && hasActiveSuggestions ? (
        <View style={styles.suggestionWrap}>
          {activeSuggestions.map(item => (
            <Pressable
              key={item}
              style={styles.suggestionRow}
              onPress={() => selectSearch(item)}
            >
              <AppText size={12} numberOfLines={1} color={COLORS.suggestText}>
                {item}
              </AppText>
              <TrendUp height={18} width={18} />
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );

  const renderSearchResultsHeader = () => (
    <>
      {renderSuggestions()}
      <View style={styles.resultsHeaderContainer}>
        <View>
          <AppText size={12} color={'#686868'}>
            Showing results for “
            <AppText size={12} weight={'medium'} color={COLORS.liteBlack}>
              {resultTitle}
            </AppText>
            ”
          </AppText>

          {hasActiveCategories ? (
            <>
              <AppText
                weight="semibold"
                size={15}
                color={COLORS.liteBlack}
                style={styles.sectionTitle}
              >
                Categories
              </AppText>
              <View style={styles.trendWrap}>
                {activeCategories.map((item, index) =>
                  renderCategoryChip(item, index),
                )}
              </View>
            </>
          ) : null}
        </View>

        {hasSearch && hasExploreServices ? (
          <>
            <AppText
              weight="semibold"
              size={15}
              color={COLORS.liteBlack}
              style={styles.sectionTitle}
            >
              Services
            </AppText>
            <FlatList
              horizontal
              data={activeExploreServices}
              keyExtractor={item => `${item.serviceId}`}
              renderItem={renderService}
              contentContainerStyle={styles.serviceRow}
              ItemSeparatorComponent={ServiceSeparator}
              keyboardShouldPersistTaps="handled"
              showsHorizontalScrollIndicator={false}
            />
          </>
        ) : null}

        {hasActivePackages ? (
          <AppText
            weight="semibold"
            size={14}
            color={COLORS.black1}
            style={styles.packageContainer}
          >
            Packages
          </AppText>
        ) : null}

        {hasSearch &&
          !activeCategories.length &&
          !activeExploreServices.length &&
          !visiblePackages.length && (
            <AppText size={13} style={{ textAlign: 'center', marginTop: 15 }}>
              -- No results found --
            </AppText>
          )}
      </View>
    </>
  );

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.searchBar}>
          <Pressable
            style={styles.headerIconButton}
            onPress={navigation.goBack}
          >
            <ArrowLeft height={24} width={24} />
          </Pressable>
          <TextInput
            ref={inputRef}
            value={searchText}
            onChangeText={value => {
              setSearchText(value);
              setSubmittedSearch('');
              dispatch(clearQuerySuggestion());
              dispatch(clearSearchResult());
            }}
            onSubmitEditing={() => {
              if (trimmedSearch) {
                submitSearch();
              }
            }}
            placeholder="Search by service, package name"
            placeholderTextColor="#B7B7B7"
            style={styles.searchInput}
            autoFocus
            returnKeyType="search"
          />
          <Pressable
            style={styles.headerIconButton}
            onPress={hasSearch ? clearSearch : undefined}
          >
            {hasSearch && <CloseSquare height={12} width={12} />}
            {!hasSearch && (
              <SearchIcon height={20} width={20} color="#515151" />
            )}
          </Pressable>
        </View>
      </View>
      <View style={styles.divider}>
        {hasSearch ? (
          <FlatList
            style={styles.container}
            data={visiblePackages}
            keyExtractor={item => `${item.id}`}
            renderItem={renderPackage}
            numColumns={2}
            ListHeaderComponent={renderSearchResultsHeader}
            columnWrapperStyle={styles.packageGridRow}
            contentContainerStyle={styles.packageGrid}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            onEndReached={loadMorePackages}
            onEndReachedThreshold={0.4}
            onScrollBeginDrag={() => {
              canLoadMoreRef.current = true;
            }}
            onMomentumScrollBegin={() => {
              canLoadMoreRef.current = true;
            }}
          />
        ) : (
          <ScrollView
            style={styles.container}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.contentContainer}>
              {hasAccessToken && hasRecentSearches ? (
                <>
                  <View style={styles.recentHeader}>
                    <AppText weight="semibold" size={14} color={COLORS.black1}>
                      Recent searches
                    </AppText>
                    <Pressable onPress={clearRecentSearches}>
                      <AppText size={12} color={COLORS.primary}>
                        Clear all
                      </AppText>
                    </Pressable>
                  </View>
                  <View style={styles.recentChipWrap}>
                    {recentSearches.map(item => (
                      <Pressable
                        key={`${item.id}`}
                        style={styles.recentChip}
                        onPress={() => selectSearch(item.searchText)}
                      >
                        <TimerIcon
                          height={14}
                          width={14}
                          style={styles.clockIcon}
                        />
                        <AppText
                          size={12}
                          numberOfLines={1}
                          color={COLORS.grey}
                          style={{ maxWidth: '95%' }}
                        >
                          {item.searchText}
                        </AppText>
                      </Pressable>
                    ))}
                  </View>
                </>
              ) : null}

              {hasPopularSearches ? (
                <>
                  <AppText
                    weight="semibold"
                    size={15}
                    color={COLORS.liteBlack}
                    style={[
                      styles.sectionTitle,
                      hasAccessToken &&
                        hasRecentSearches &&
                        styles.recentPopularSectionTitle,
                    ]}
                  >
                    Popular Searches
                  </AppText>
                  <View style={styles.trendWrap}>
                    {popularSearches.map((item, index) =>
                      renderTrendChip(item, index),
                    )}
                  </View>
                </>
              ) : null}
              {!isSubmitted && hasExploreServices ? (
                <>
                  <AppText
                    weight="semibold"
                    size={15}
                    color={COLORS.liteBlack}
                    style={styles.sectionTitle}
                  >
                    Explore our services
                  </AppText>
                  <FlatList
                    horizontal
                    data={activeExploreServices}
                    keyExtractor={item => `${item.serviceId}`}
                    renderItem={renderService}
                    contentContainerStyle={styles.serviceRow}
                    ItemSeparatorComponent={ServiceSeparator}
                    keyboardShouldPersistTaps="handled"
                    showsHorizontalScrollIndicator={false}
                  />
                </>
              ) : null}
            </View>
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
};

export default Search;
