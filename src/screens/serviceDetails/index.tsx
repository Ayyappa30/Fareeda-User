import React from 'react';
import {
  Animated,
  FlatList,
  GestureResponderEvent,
  Easing,
  Image,
  ImageSourcePropType,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleProp,
  TextStyle,
  ViewStyle,
  View,
  StatusBar,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import StaffRatedSvg from '../../assets/serviceDetails/staff-rated';
import StaffRatedBgSvg from '../../assets/serviceDetails/staff-ratedbg.svg';
import StarIcon from '../../assets/serviceDetails/star.svg';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import {
  AppText,
  Button,
  ReasonCard,
  NotFindingQuoteCard,
  ServiceImage,
} from '../../components';
import { NavigationProp, RootStackParamList } from '../../routes';
import { useQuoteNavigation } from '../../utility/hooks/useQuoteNavigation';
import { styles } from './styles';
import { useServiceDetails } from './useServiceDetails';
import {
  CleaningCard,
  formatReviewCount,
  getPackageSections,
  MostBookedBadge,
  OfferBanner,
  PackageSection,
  ReasonIcon,
  renderStaffCard,
} from './helpers';
import { SafeAreaView } from 'react-native-safe-area-context';

const cleaningHero = require('../../assets/fallbackImgBanner.png');
const SKELETON_MIN_OPACITY = 0.35;
const SKELETON_MAX_OPACITY = 0.8;

const truncateLabel = (label: string, maxLength = 15) => {
  if (label.length <= maxLength) {
    return label;
  }

  return `${label.slice(0, maxLength - 3).trimEnd()}...`;
};

const normalizeSectionName = (value?: string | number | null) =>
  String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');

const WhyChooseUsIcon = ({ imageUrl }: { imageUrl?: string | null }) => {
  const [hasImageError, setHasImageError] = React.useState(false);
  const normalizedImageUrl = String(imageUrl ?? '').trim();

  React.useEffect(() => {
    setHasImageError(false);
  }, [normalizedImageUrl]);

  if (!normalizedImageUrl || hasImageError) {
    return <ReasonIcon />;
  }

  return (
    <View style={styles.reasonFallbackIconWrap}>
      <Image
        source={{ uri: normalizedImageUrl }}
        style={styles.reasonFallbackIcon}
        onError={() => setHasImageError(true)}
      />
    </View>
  );
};

const ExpandableDescription = ({
  description,
  style,
  containerStyle,
  viewMoreButtonStyle,
}: {
  description?: string;
  style?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  viewMoreButtonStyle?: StyleProp<ViewStyle>;
}) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [measuredLineCount, setMeasuredLineCount] = React.useState(0);
  const [collapsedPreview, setCollapsedPreview] = React.useState('');

  React.useEffect(() => {
    setIsExpanded(false);
    setMeasuredLineCount(0);
    setCollapsedPreview('');
  }, [description]);

  if (!description) {
    return null;
  }

  const normalizedDescription = description.replace(/\s+/g, ' ').trim();
  const isLong = measuredLineCount > 2 || normalizedDescription.length > 90;

  const handleExpandToggle = (event: GestureResponderEvent) => {
    event.stopPropagation();
    setIsExpanded(currentValue => !currentValue);
  };

  return (
    <View style={[styles.expandableDescriptionWrap, containerStyle]}>
      {!collapsedPreview ? (
        <AppText
          style={[style, styles.descriptionMeasureText]}
          onTextLayout={event => {
            const lines = event.nativeEvent.lines;
            const lineCount = lines.length;

            setMeasuredLineCount(currentLineCount =>
              currentLineCount >= lineCount ? currentLineCount : lineCount,
            );

            if (lineCount > 2) {
              const twoLineText = lines
                .slice(0, 2)
                .map(line => line.text)
                .join(' ')
                .replace(/\s+/g, ' ')
                .trim();
              const nextPreview = twoLineText.slice(0, -18).trimEnd();

              if (nextPreview) {
                setCollapsedPreview(`${nextPreview} `);
              }
            }
          }}
        >
          {description}
        </AppText>
      ) : null}
      <AppText
        style={[
          style,
          !isExpanded && isLong ? styles.collapsedDescriptionText : null,
        ]}
        numberOfLines={isExpanded || !isLong ? undefined : 2}
        ellipsizeMode="tail"
      >
        {description}
        {isExpanded && isLong ? (
          <AppText style={styles.linkText} onPress={handleExpandToggle}>
            {'  View less'}
          </AppText>
        ) : null}
      </AppText>
      {!isExpanded && isLong ? (
        <Pressable
          hitSlop={8}
          style={[styles.inlineViewMoreButton, viewMoreButtonStyle]}
          onPress={handleExpandToggle}
        >
          <AppText style={styles.linkText}>View more</AppText>
        </Pressable>
      ) : null}
    </View>
  );
};

const PackageTabSeparator = () => <View style={styles.tabGap} />;

const SkeletonBlock = ({
  style,
  radius = 12,
}: {
  style?: any;
  radius?: number;
}) => {
  const pulse = React.useRef(new Animated.Value(SKELETON_MIN_OPACITY)).current;

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: SKELETON_MAX_OPACITY,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: SKELETON_MIN_OPACITY,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => animation.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        {
          opacity: pulse,
          borderRadius: radius,
        },
        style,
      ]}
    />
  );
};

const ServiceDetailsSkeleton = () => (
  <GestureHandlerRootView style={styles.screen}>
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.loadingContent}
      showsVerticalScrollIndicator={false}
      scrollEnabled={false}
    >
      <SkeletonBlock style={styles.loadingHero} radius={0} />
      <View style={styles.loadingDetailsPanel}>
        <SkeletonBlock style={styles.loadingTitle} />
        <View style={styles.loadingRatingRow}>
          <SkeletonBlock style={styles.loadingRatingIcon} radius={9} />
          <SkeletonBlock style={styles.loadingRatingText} />
          <SkeletonBlock style={styles.loadingReviewText} />
        </View>
        <SkeletonBlock style={styles.loadingDescriptionLine} />
        <SkeletonBlock style={styles.loadingDescriptionLineShort} />
        <SkeletonBlock style={styles.loadingTabRow} />
      </View>

      <View style={styles.loadingSection}>
        <SkeletonBlock style={styles.loadingSectionTitle} />
        <SkeletonBlock style={styles.loadingCard} />
        <SkeletonBlock style={styles.loadingCard} />
      </View>

      <View style={styles.loadingSection}>
        <SkeletonBlock style={styles.loadingSectionTitleWide} />
        <SkeletonBlock style={styles.loadingCard} />
        <SkeletonBlock style={styles.loadingCard} />
        <SkeletonBlock style={styles.loadingCard} />
      </View>
    </ScrollView>
  </GestureHandlerRootView>
);

const ServiceDetails = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'serviceDetails'>>();
  const serviceId = route.params?.serviceId;
  const categoryName = route.params?.categoryName;
  const navigation = useNavigation<NavigationProp>();
  const handleQuotePress = useQuoteNavigation(serviceId);
  const {
    data: serviceDetails,
    topPerformers,
    error: serviceDetailsError,
    isLoading: isServiceDetailsLoading,
  } = useServiceDetails(serviceId ?? undefined);
  const scrollViewRef = React.useRef<ScrollView>(null);
  const packageTabListRef = React.useRef<FlatList<PackageSection>>(null);
  const sectionLayouts = React.useRef<Record<string, number>>({});
  const hasScrolledToInitialSection = React.useRef(false);
  const [selectedSectionId, setSelectedSectionId] = React.useState('');

  const scrollToSection = React.useCallback((sectionY: number) => {
    scrollViewRef.current?.scrollTo({
      y: Math.max(sectionY - 12, 0),
      animated: true,
    });
  }, []);

  const packageSections = React.useMemo(
    () => getPackageSections(serviceDetails),
    [serviceDetails],
  );

  const initialSectionId = React.useMemo(() => {
    const normalizedCategoryName = normalizeSectionName(categoryName);

    if (!normalizedCategoryName) {
      return '';
    }

    return (
      packageSections.find(section => {
        const sectionNames = [
          section.id,
          section.title,
          section.cards[0]?.categoryName,
        ];

        return sectionNames.some(
          sectionName =>
            normalizeSectionName(sectionName) === normalizedCategoryName,
        );
      })?.id ?? ''
    );
  }, [categoryName, packageSections]);

  React.useEffect(() => {
    hasScrolledToInitialSection.current = false;
  }, [initialSectionId, serviceId]);

  React.useEffect(() => {
    const firstSectionId = initialSectionId || (packageSections[0]?.id ?? '');

    if (!firstSectionId) {
      setSelectedSectionId('');
      return;
    }

    const selectedSectionExists = packageSections.some(
      section => section.id === selectedSectionId,
    );

    if (
      initialSectionId &&
      !hasScrolledToInitialSection.current &&
      selectedSectionId !== initialSectionId
    ) {
      setSelectedSectionId(initialSectionId);
      return;
    }

    if (!selectedSectionId || !selectedSectionExists) {
      setSelectedSectionId(firstSectionId);
    }
  }, [initialSectionId, packageSections, selectedSectionId]);

  const scrollPackageTabIntoView = React.useCallback(
    (sectionId: string) => {
      const sectionIndex = packageSections.findIndex(
        section => section.id === sectionId,
      );

      if (sectionIndex < 0) {
        return;
      }

      packageTabListRef.current?.scrollToIndex({
        index: sectionIndex,
        animated: true,
        viewPosition: 0.5,
      });
    },
    [packageSections],
  );

  React.useEffect(() => {
    const sectionY = sectionLayouts.current[initialSectionId];

    if (
      !initialSectionId ||
      sectionY === undefined ||
      hasScrolledToInitialSection.current
    ) {
      return;
    }

    hasScrolledToInitialSection.current = true;
    setSelectedSectionId(initialSectionId);
    scrollPackageTabIntoView(initialSectionId);
    requestAnimationFrame(() => {
      scrollToSection(sectionY);
    });
  }, [
    initialSectionId,
    packageSections,
    scrollPackageTabIntoView,
    scrollToSection,
  ]);

  const handleSectionLayout =
    (sectionId: string) => (event: LayoutChangeEvent) => {
      const sectionY = event.nativeEvent?.layout?.y;

      if (sectionY === undefined) {
        return;
      }

      sectionLayouts.current[sectionId] = sectionY;

      if (
        initialSectionId === sectionId &&
        !hasScrolledToInitialSection.current
      ) {
        hasScrolledToInitialSection.current = true;
        setSelectedSectionId(sectionId);
        scrollPackageTabIntoView(sectionId);
        requestAnimationFrame(() => {
          scrollToSection(sectionY);
        });
      }
    };

  const handleSectionPress = (sectionId: string) => {
    setSelectedSectionId(sectionId);
    scrollPackageTabIntoView(sectionId);
    scrollToSection(sectionLayouts.current[sectionId] ?? 0);
  };

  const renderPackageTab = ({ item }: { item: PackageSection }) => {
    const isSelected = selectedSectionId === item.id;

    return (
      <Button
        label={truncateLabel(item.title)}
        type={isSelected ? 'filled' : 'outlined'}
        onPress={() => handleSectionPress(item.id)}
        buttonStyle={isSelected ? styles.activeTab : styles.inactiveTab}
        labelStyle={isSelected ? styles.activeTabText : styles.inactiveTabText}
        labelNumberOfLines={1}
        labelEllipsizeMode="tail"
      />
    );
  };

  const startingPrice = Number(serviceDetails?.startingPrice ?? 0);
  const serviceName =
    serviceDetails?.serviceName ??
    serviceDetails?.name ??
    serviceDetails?.title ??
    'Cleaning Service';
  const serviceDescription =
    serviceDetails?.serviceDescription ??
    serviceDetails?.overview ??
    serviceDetails?.description ??
    '';
  const rating = Number(serviceDetails?.averageRating ?? 0);
  const reviewCount = Number(serviceDetails?.reviewCount ?? 0);
  const whyChooseUs = Array.isArray(serviceDetails?.whyChooseUs)
    ? serviceDetails.whyChooseUs
        .filter(item => item.status !== 'INACTIVE')
        .sort(
          (currentItem, nextItem) =>
            Number(currentItem.displayOrder ?? 0) -
            Number(nextItem.displayOrder ?? 0),
        )
    : [];
  const heroImageUrl = serviceDetails?.serviceImage;
  const heroSource: ImageSourcePropType = heroImageUrl
    ? { uri: heroImageUrl }
    : cleaningHero;
  const useFallbackHeroBanner = !heroImageUrl;

  const renderServiceCard = (item: CleaningCard) => {
    console.log('item', item);
    return (
      <Pressable
        key={item.id}
        style={styles.serviceCard}
        onPress={() =>
          navigation.navigate('packageDetails', { id: String(item.id) })
        }
      >
        <View style={styles.serviceCardContent}>
          <View>
            <Image
              source={item.imageUrl ? { uri: item.imageUrl } : cleaningHero}
              style={styles.cardImage}
            />
            {item.mostBooked ? <MostBookedBadge /> : null}
          </View>
          <View style={styles.cardBody}>
            <AppText
              style={styles.cardTitle}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.title}
            </AppText>
            <ExpandableDescription
              description={item.description}
              style={styles.cardDescription}
              containerStyle={styles.cardDescriptionWrap}
              viewMoreButtonStyle={styles.cardViewMoreButton}
            />

            <View style={styles.cardFooter}>
              <View>
                <AppText style={styles.mutedLabel}>Starts from</AppText>
                <View style={styles.priceRow}>
                  <AppText style={styles.cardPrice}>
                    AED {item.startingPrice}
                  </AppText>
                  {item.originalPrice ? (
                    <AppText style={styles.strikePrice}>
                      AED {item.originalPrice}
                    </AppText>
                  ) : null}
                </View>
              </View>
              <View style={styles.ratingBlock}>
                <View style={styles.ratingLine}>
                  <StarIcon width={16} height={16} />
                  <AppText style={styles.ratingText}>
                    {Number(item.rating ?? 0).toFixed(1)}
                  </AppText>
                </View>
                <AppText style={styles.reviewText}>
                  ({formatReviewCount(item.reviewCount)} reviews)
                </AppText>
              </View>
            </View>
          </View>
          {item.subscription ? <OfferBanner /> : null}
        </View>
      </Pressable>
    );
  };

  if (isServiceDetailsLoading) {
    return <ServiceDetailsSkeleton />;
  }

  return (
    <GestureHandlerRootView style={styles.screen}>
      {/* <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}> */}
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <ScrollView
        ref={scrollViewRef}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ServiceImage
          source={heroSource}
          variant={useFallbackHeroBanner ? 'fallbackBanner' : 'hero'}
          containerStyle={
            useFallbackHeroBanner ? styles.fallbackHeroContainer : undefined
          }
          fallbackImageStyle={
            useFallbackHeroBanner ? styles.fallbackHeroImage : undefined
          }
        />

        <View style={styles.detailsPanel}>
          {/* {serviceDetailsError ? (
            <AppText style={styles.description}>{serviceDetailsError}</AppText>
          ) : null} */}
          <View style={styles.titleRow}>
            <View style={styles.titleBlock}>
              <AppText
                style={styles.serviceTitle}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {serviceName}
              </AppText>
              <AppText style={styles.mutedLabel}>Starts from</AppText>
              <AppText weight="semibold" style={styles.price}>
                AED {startingPrice}
              </AppText>
            </View>
            <View style={styles.ratingBlock}>
              <View style={styles.ratingLine}>
                <StarIcon width={18} height={18} />
                <AppText style={styles.ratingText}>{rating.toFixed(1)}</AppText>
              </View>
              <AppText style={styles.reviewText}>
                ({formatReviewCount(reviewCount)} reviews)
              </AppText>
            </View>
          </View>
          {serviceDescription ? (
            <ExpandableDescription
              description={serviceDescription}
              style={styles.description}
            />
          ) : null}
          {packageSections.length > 0 ? (
            <FlatList
              horizontal
              data={packageSections}
              renderItem={renderPackageTab}
              keyExtractor={item => item.id}
              ref={packageTabListRef}
              style={styles.tabRow}
              contentContainerStyle={styles.tabListContent}
              ItemSeparatorComponent={PackageTabSeparator}
              onScrollToIndexFailed={({ index }) => {
                setTimeout(() => {
                  packageTabListRef.current?.scrollToIndex({
                    index,
                    animated: true,
                    viewPosition: 0.5,
                  });
                }, 100);
              }}
              showsHorizontalScrollIndicator={false}
            />
          ) : null}
        </View>

        {packageSections.length > 0 ? (
          packageSections.map(section => (
            <View
              key={section.id}
              style={styles.section}
              onLayout={handleSectionLayout(section.id)}
            >
              <AppText
                style={styles.sectionTitle}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {section.title}
              </AppText>
              {section.cards.map(renderServiceCard)}
            </View>
          ))
        ) : (
          <View style={styles.section}>
            <AppText style={styles.sectionTitle}>Packages</AppText>
            <AppText style={styles.noPackagesDescription}>
              No packages available.
            </AppText>
          </View>
        )}

        <View style={styles.sectionDivider} />
        <View style={styles.quoteParent}>
          <NotFindingQuoteCard onPress={handleQuotePress} />
        </View>
        <View style={styles.sectionDivider} />
        {topPerformers.length > 0 ? (
          <View style={styles.staffSection}>
            <View style={styles.staffHeader}>
              <StaffRatedBgSvg
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                style={styles.staffHeaderSvg}
              />
              <AppText style={styles.staffTitle} numberOfLines={1}>
                Our top rated staff
              </AppText>
              <View style={styles.staffMiniPeople}>
                <StaffRatedSvg
                  width={67}
                  height={68}
                  style={styles.staffMiniSvg}
                />
              </View>
            </View>
            <FlatList
              data={topPerformers}
              horizontal
              renderItem={renderStaffCard}
              keyExtractor={item => String(item.staffId)}
              showsHorizontalScrollIndicator={false}
              style={styles.staffCarousel}
              contentContainerStyle={styles.staffList}
            />
          </View>
        ) : null}
        {/* why choose us */}
        {whyChooseUs.length > 0 ? (
          <View style={styles.whySection}>
            <AppText style={styles.chooseTitle}>Why choose us</AppText>
            {whyChooseUs.map(item => (
              <ReasonCard
                key={String(item.id ?? item.title)}
                title={item.title ?? ''}
                description={item.description ?? ''}
                descriptionContent={
                  <ExpandableDescription
                    description={item.description ?? ''}
                    style={styles.reasonDescription}
                  />
                }
                icon={<WhyChooseUsIcon imageUrl={item.service3Dimage} />}
              />
            ))}
          </View>
        ) : null}
      </ScrollView>
      {/* </SafeAreaView> */}
    </GestureHandlerRootView>
  );
};

export default ServiceDetails;
