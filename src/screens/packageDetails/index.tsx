import React from 'react';
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetView,
  useBottomSheetSpringConfigs,
} from '@gorhom/bottom-sheet';
import {
  CommonActions,
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {
  Animated,
  Easing,
  FlatList,
  Image,
  ImageSourcePropType,
  InteractionManager,
  ListRenderItem,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import {
  FlatList as GestureFlatList,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';

import {
  clock as ClockIcon,
  people as PeopleIcon,
  planGrid as PlanGridIcon,
  cleaner as CleanerIcon,
  editWhite as EditIcon,
} from '../../assets/svg';
import StarIcon from '../../assets/serviceDetails/star.svg';
import SuccessTickIcon from '../../assets/svg/Success-tik.svg';
import ToggleIcon from '../../assets/svg/Toggle.svg';
import UntoggleIcon from '../../assets/svg/Untoggle.svg';
import WrongTickIcon from '../../assets/svg/wrong-tick.svg';
import FallbackImageSmallIcon from '../../assets/svg/fallbackImageSmall';
import {
  AppText,
  CustomerTestimonials,
  ExpandableText,
  FareedaStandards,
  NotFindingQuoteCard,
  PackageFaq,
  ServiceImage,
  ServiceWorks,
} from '../../components';
import {
  navigateWithoutDuplicates,
  NavigationProp,
  RootStackParamList,
} from '../../routes';
import { styles } from './styles';
import { COLORS } from '../../themes';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { getPackageDetailsRequest } from '../../redux/slices/packageSlice';
import {
  addCartItemRequest,
  addGuestCartItem,
  GUEST_CART_ITEM_PREFIX,
  isGuestCartItemId,
  updateCartItemRequest,
  updateGuestCartItem,
} from '../../redux/slices/cartSlice';
import ToastMessage, { showToast } from '../../components/toastMessage';
import { verticalScale } from 'react-native-size-matters';
import { STORAGE_KEYS } from '../../constants/storage';
import { getStorageValue } from '../../utility/asyncstorage';
import { truncateText } from '../../utility/common';
import { useQuoteNavigation } from '../../utility/hooks/useQuoteNavigation';

type PackageDetailsRouteProp = RouteProp<RootStackParamList, 'packageDetails'>;
type MaterialItem = {
  id: string;
  title: string;
  image?: ImageSourcePropType;
  /** From the API's `requiredQuantity`. Empty when not configured. */
  quantity?: string;
  /** Unit for `quantity`, e.g. "L". */
  unit?: string;
};
type SectionTextItem = {
  id: string;
  title: string;
  description?: string | null;
  image?: string | null;
};
type FaqUiItem = {
  id: string;
  question: string;
  answer: string;
};

const packageHero = require('../../assets/fallbackImgBanner.png');
const MATERIAL_PAGE_SIZE = 4;
// The plan label shares one row with the staff count and duration. A long
// property name (e.g. "second BNHKMK") pushed that row past the screen edge, so
// it is cut to a character count rather than to the available width — the other
// two items keep their space regardless of how long the label is.
const PLAN_LABEL_MAX_LENGTH = 14;
const SKELETON_PULSE_MIN = 0.35;
const SKELETON_PULSE_MAX = 0.8;

const MaterialImage = ({ source }: { source?: ImageSourcePropType }) => {
  const [hasImageError, setHasImageError] = React.useState(false);

  React.useEffect(() => {
    setHasImageError(false);
  }, [source]);

  if (!source || hasImageError) {
    return <FallbackImageSmallIcon width={92} height={82} />;
  }

  return (
    <Image
      source={source}
      style={styles.materialImage}
      onError={() => setHasImageError(true)}
    />
  );
};

const truncateLabel = (label: string, maxLength = 15) => {
  if (label.length <= maxLength) {
    return label;
  }

  return `${label.slice(0, maxLength - 3).trimEnd()}...`;
};

// "2 hours" -> "2". The clock icon on the chip already conveys the unit.
// Only the hour suffix is stripped, so labels in other units (e.g.
// "30 minutes") keep their wording rather than becoming a bare number.
const formatDurationLabel = (label: string) =>
  label.replace(/^(\d+(?:\.\d+)?)\s*-?\s*hours?$/i, '$1');

const parseDurationHours = (value?: string | number | null) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  const matchedDuration = String(value ?? '').match(/\d+/);
  const duration = matchedDuration ? Number(matchedDuration[0]) : 0;

  return Number.isFinite(duration) ? duration : 0;
};

const normalizeText = (value?: string | number | null) =>
  String(value ?? '')
    .trim()
    .toLowerCase();

const normalizeBoolean = (value: unknown) =>
  value === true || String(value ?? '').toLowerCase() === 'true';

const getCartMaterialType = (item?: any) => {
  const value =
    item?.materialType ??
    item?.materialtype ??
    item?.withMaterial ??
    item?.usingMaterial;

  return value === undefined || value === null
    ? undefined
    : normalizeBoolean(value);
};

const formatAedPrice = (value?: string | number | null) => {
  const priceText = String(value ?? 0).trim();
  const numericValue = Number(priceText.replace(/^aed\s*/i, ''));

  return `AED ${
    Number.isNaN(numericValue) ? priceText : numericValue.toFixed(2)
  }`;
};

const normalizeCartPayloadForCompare = (payload: {
  packageId?: number;
  propertyType?: string;
  materialType?: boolean;
  staffCount?: number;
  duration?: number;
  durationUnit?: string;
}) => ({
  packageId: Number(payload.packageId ?? 0),
  propertyType: normalizeText(payload.propertyType),
  materialType: Boolean(payload.materialType),
  staffCount: Number(payload.staffCount ?? 0),
  duration: Number(payload.duration ?? 0),
  durationUnit: normalizeText(payload.durationUnit),
});

const getCartMutationErrorMessage = (error: any) => {
  const status = error?.status ?? error?.response?.status;

  if (Number(status) === 409) {
    return 'Selected package is not available at the moment';
  }

  return (
    error?.message ??
    error?.response?.data?.message ??
    String(error ?? 'Something went wrong')
  );
};

const SkeletonBlock = ({
  style,
  radius = 12,
}: {
  style?: any;
  radius?: number;
}) => {
  const pulse = React.useRef(new Animated.Value(SKELETON_PULSE_MIN)).current;

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: SKELETON_PULSE_MAX,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: SKELETON_PULSE_MIN,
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

const PackageDetailsSkeleton = () => (
  <GestureHandlerRootView style={styles.screen}>
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.loadingContent}
      showsVerticalScrollIndicator={false}
      scrollEnabled={false}
    >
      <SkeletonBlock style={styles.loadingHero} radius={0} />
      <View style={styles.afterHeroSection}>
        <View style={styles.loadingDetailsPanel}>
          <SkeletonBlock style={styles.loadingTitle} />
          <View style={styles.loadingRatingRow}>
            <SkeletonBlock style={styles.loadingRatingIcon} radius={9} />
            <SkeletonBlock style={styles.loadingRatingText} />
            <SkeletonBlock style={styles.loadingReviewText} />
          </View>
          <SkeletonBlock style={styles.loadingDescriptionLine} />
          <SkeletonBlock style={styles.loadingDescriptionLineShort} />
        </View>

        <View style={styles.loadingBody}>
          <SkeletonBlock style={styles.loadingCard} />
          <SkeletonBlock style={styles.loadingCard} />
          <SkeletonBlock style={styles.loadingCard} />
          <SkeletonBlock style={styles.loadingCardTall} />
          <SkeletonBlock style={styles.loadingCardTall} />
        </View>
      </View>
    </ScrollView>
  </GestureHandlerRootView>
);

const PackageUnavailableState = ({
  onRedirectHome,
}: {
  onRedirectHome: () => void;
}) => {
  React.useEffect(() => {
    const redirectTimer = setTimeout(onRedirectHome, 3000);

    return () => clearTimeout(redirectTimer);
  }, [onRedirectHome]);

  return (
    <GestureHandlerRootView style={styles.screen}>
      <View style={styles.unavailableContainer}>
        <View style={styles.unavailableCard}>
          <AppText
            weight="semibold"
            size={18}
            color={COLORS.black2}
            style={styles.unavailableTitle}
          >
            Package unavailable
          </AppText>
          <AppText
            weight="regular"
            size={13}
            color={COLORS.grey}
            style={styles.unavailableMessage}
          >
            This package is no longer available. Redirecting you to home in 3
            seconds.
          </AppText>
          <Pressable style={styles.unavailableButton} onPress={onRedirectHome}>
            <AppText
              weight="medium"
              size={12}
              color={COLORS.white}
              style={styles.unavailableButtonText}
            >
              Go to home
            </AppText>
          </Pressable>
        </View>
      </View>
      <ToastMessage />
    </GestureHandlerRootView>
  );
};

const PackageDetails = () => {
  const route = useRoute<PackageDetailsRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const packageId = route.params?.id ?? '';
  const returnState = route.params?.returnState;
  const editCartItem = route.params?.editCartItem;
  const packageBackBehavior = route.params?.backBehavior;
  const isEditCartMode = Boolean(editCartItem?.cartItemId);
  const bottomSheetRef = React.useRef<BottomSheetModal>(null);
  const sheetAnimationConfigs = useBottomSheetSpringConfigs({
    damping: 30,
    stiffness: 360,
    mass: 0.9,
    overshootClamping: true,
    energyThreshold: 0.001,
  });
  const isRedirectingHomeRef = React.useRef(false);
  const openedExistingSelectionKeyRef = React.useRef<string | null>(null);
  const didOpenReturnSheetRef = React.useRef(false);
  const didRestoreReturnStateRef = React.useRef(false);
  const didRestoreReturnDurationRef = React.useRef(false);
  const prefilledExistingSelectionKeyRef = React.useRef<string | null>(null);
  const prefilledExistingDurationKeyRef = React.useRef<string | null>(null);
  const [returnPlanRestored, setReturnPlanRestored] = React.useState(false);
  const [returnDurationRestored, setReturnDurationRestored] =
    React.useState(false);
  const [withMaterial, setWithMaterial] = React.useState(true);
  const [selectedPlanId, setSelectedPlanId] = React.useState('');
  const [selectedDurationId, setSelectedDurationId] = React.useState('');
  const [staffCount, setStaffCount] = React.useState(0);
  const [isChangePlanMode, setChangePlanMode] = React.useState(false);
  const [hasPackageDetailsError, setHasPackageDetailsError] =
    React.useState(false);
  const redirectToHome = React.useCallback(() => {
    isRedirectingHomeRef.current = true;
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'userBottomTab',
            params: {
              screen: 'home',
            },
          },
        ],
      }),
    );
  }, [navigation]);
  React.useEffect(() => {
    if (packageBackBehavior !== 'home') {
      return undefined;
    }

    const unsubscribe = navigation.addListener('beforeRemove', event => {
      if (isRedirectingHomeRef.current) {
        return;
      }

      event.preventDefault();
      redirectToHome();
    });

    return unsubscribe;
  }, [navigation, packageBackBehavior, redirectToHome]);
  const packageDetails = useAppSelector(state => state.package.packageDetails);
  // The banner sits inside a package, so the quote opens on that service.
  const handleQuotePress = useQuoteNavigation(packageDetails?.serviceId);
  const addCartItemIsLoading = useAppSelector(
    state => state.cart.addCartItemIsLoading,
  );
  const updateCartItemIsLoading = useAppSelector(
    state => state.cart.updateCartItemIsLoading,
  );
  const guestItems = useAppSelector(state => state.cart.guestItems);
  const isPackageDetailsLoading = useAppSelector(
    state => state.package.getPackageDetailsIsLoading,
  );
  const isCurrentPackageLoaded =
    packageDetails?.packageId !== undefined &&
    String(packageDetails.packageId) === String(packageId);

  const [visibleMaterialCount, setVisibleMaterialCount] =
    React.useState(MATERIAL_PAGE_SIZE);
  const heroImage = packageDetails?.image
    ? { uri: packageDetails.image }
    : packageHero;
  const useFallbackHeroBanner = !packageDetails?.image;
  const packageTitle = packageDetails?.packageName || 'Full Home Cleaning';
  const packageOverview =
    packageDetails?.overview ||
    'Professional home cleaning tailored to your needs from routine upkeep to intensive deep cleaning, delivered by trained in-house staff.';
  const hasApiMaterials = Boolean(packageDetails?.materials?.length);
  const mappedIncludedItems = React.useMemo(
    () =>
      Array.isArray(packageDetails?.includedItems) &&
      packageDetails.includedItems.length > 0
        ? packageDetails.includedItems.map(item => item.title).filter(Boolean)
        : [],
    [packageDetails?.includedItems],
  );
  const mappedNotIncludedItems = React.useMemo(
    () =>
      Array.isArray(packageDetails?.notIncludedItems) &&
      packageDetails.notIncludedItems.length > 0
        ? packageDetails.notIncludedItems
            .map(item => item.title)
            .filter(Boolean)
        : [],
    [packageDetails?.notIncludedItems],
  );
  const serviceSteps = React.useMemo(
    () =>
      Array.isArray(packageDetails?.serviceSteps) &&
      packageDetails.serviceSteps.length > 0
        ? packageDetails.serviceSteps.map((item, index) => ({
            id: `${item.title || 'step'}-${index}`,
            title: item.title || `Step ${index + 1}`,
            description: item.description,
          }))
        : [],
    [packageDetails?.serviceSteps],
  );
  const fareedaStandards = React.useMemo<SectionTextItem[] | undefined>(
    () =>
      Array.isArray(packageDetails?.fareedaStandards) &&
      packageDetails.fareedaStandards.length > 0
        ? packageDetails.fareedaStandards.map((item, index) => ({
            id: String(item.id ?? `${item.title || 'standard'}-${index}`),
            title: item.title || 'Fareeda Standard',
            description: item.description,
            image: item.image,
          }))
        : undefined,
    [packageDetails?.fareedaStandards],
  );
  const faqItems = React.useMemo<FaqUiItem[] | undefined>(
    () =>
      Array.isArray(packageDetails?.faq) && packageDetails.faq.length > 0
        ? packageDetails.faq.map((item, index) => ({
            id: `${item.question || 'faq'}-${index}`,
            question: item.question || 'Question',
            answer: item.answer || '',
          }))
        : undefined,
    [packageDetails?.faq],
  );
  const hasIncludedItems = mappedIncludedItems.length > 0;
  const hasNotIncludedItems = mappedNotIncludedItems.length > 0;
  const hasServiceSteps = serviceSteps.length > 0;
  const hasFareedaStandards = Boolean(fareedaStandards?.length);
  const hasFaqItems = Boolean(faqItems?.length);
  const hasVariations = (packageDetails?.pricing?.variations?.length ?? 0) > 0;
  const isSinglePricePackage =
    String(packageDetails?.priceType ?? '').toLowerCase() === 'single';
  const servicePlanOptions = React.useMemo(
    () =>
      (packageDetails?.pricing?.variations ?? []).map((item, index) => ({
        id: `${item.variableName || 'variation'}-${index}`,
        label: item.variableName || `Option ${index + 1}`,
        oldPrice: Number(item.actualPrice ?? 0),
        price: Number(item.ourPrice ?? 0),
        variation: item,
      })),
    [packageDetails?.pricing?.variations],
  );
  const selectedPlan = servicePlanOptions.find(
    item => item.id === selectedPlanId,
  );
  const hasSelectedPlan = Boolean(selectedPlan);
  const selectedVariation = selectedPlan?.variation;
  const selectedVariationMaterials = React.useMemo(() => {
    // The variation carries its own `materials`, so use them directly. Matching
    // the package-level list back by variationName only worked when that string
    // matched the plan label exactly, so a variation with a real material (e.g.
    // "single Bhk", cost 80) could end up with none and be priced without it.
    // An empty array here is meaningful — that variation genuinely has none.
    if (Array.isArray(selectedVariation?.materials)) {
      return selectedVariation.materials;
    }

    if (!packageDetails?.materials?.length || !selectedPlan?.label) {
      return [];
    }

    return packageDetails.materials.filter(
      item =>
        normalizeText(item.variationName) === normalizeText(selectedPlan.label),
    );
  }, [
    packageDetails?.materials,
    selectedPlan?.label,
    selectedVariation?.materials,
  ]);
  const applicableMaterialItems = React.useMemo(() => {
    // For a selected variation, only that variation's own materials count
    // toward the price. If it has none, add no material cost — don't fall back
    // to the package-wide materials (that would charge for a different variant).
    if ((hasVariations || !isSinglePricePackage) && hasSelectedPlan) {
      return selectedVariationMaterials;
    }

    return packageDetails?.materials ?? [];
  }, [
    hasVariations,
    hasSelectedPlan,
    isSinglePricePackage,
    packageDetails?.materials,
    selectedVariationMaterials,
  ]);
  const selectedMaterialCostItem = applicableMaterialItems[0];
  // A variation can carry no materials of its own (e.g. "second BNHKMK"), in
  // which case there is nothing to opt into. Derived rather than forced into
  // `withMaterial` state, so the user's toggle choice is remembered if they
  // switch back to a variation that does have materials.
  const hasApplicableMaterials = applicableMaterialItems.length > 0;
  const isMaterialSelected = withMaterial && hasApplicableMaterials;
  const materialCost = React.useMemo(
    () =>
      isMaterialSelected ? Number(selectedMaterialCostItem?.cost ?? 0) : 0,
    [selectedMaterialCostItem?.cost, isMaterialSelected],
  );
  const displayMaterialSource = React.useMemo(() => {
    if (hasVariations && hasSelectedPlan) {
      return selectedVariationMaterials.length > 0
        ? selectedVariationMaterials
        : packageDetails?.materials ?? [];
    }

    return packageDetails?.materials ?? [];
  }, [
    hasSelectedPlan,
    hasVariations,
    packageDetails?.materials,
    selectedVariationMaterials,
  ]);
  const materialItems = React.useMemo<MaterialItem[]>(
    () =>
      displayMaterialSource.map((item, index) => ({
        id: `${item.id ?? item.materialName ?? 'material'}-${index}`,
        title: item.materialName || item.variationName || 'Material',
        image: item.image ? { uri: item.image } : undefined,
        // The package API names this `requiredQuantity` (booking details uses
        // `quantity`). It arrives as a string and is null when not configured.
        quantity:
          item.requiredQuantity === null || item.requiredQuantity === undefined
            ? ''
            : String(item.requiredQuantity),
        unit: String(item.unit ?? ''),
      })),
    [displayMaterialSource],
  );
  const visibleMaterials = React.useMemo(
    () => materialItems.slice(0, visibleMaterialCount),
    [materialItems, visibleMaterialCount],
  );
  const hasMoreMaterials = visibleMaterialCount < materialItems.length;
  const showMaterialCard = hasApiMaterials && materialItems.length > 0;
  const showStaffBasedOptions = Boolean(
    selectedVariation?.staffBasedPricingEnabled &&
      selectedVariation.staffPricing?.length,
  );
  const serviceDurationOptions = React.useMemo(() => {
    if (!showStaffBasedOptions) {
      return [];
    }

    return (selectedVariation?.staffPricing ?? []).reduce<
      {
        id: string;
        label: string;
        pricing: {
          actualPrice: number;
          ourPrice: number;
          minimumStaffCount: number;
          maximumStaffCount: number;
          requiredTime: string;
          hourActualPrice: number;
          hourOurPrice: number;
        };
      }[]
    >((options, staffPricing, staffPricingIndex) => {
      const hourlyPricingItems = staffPricing.pricePerHours?.length
        ? staffPricing.pricePerHours
        : [staffPricing];

      const mappedOptions = hourlyPricingItems
        .filter(item => Boolean(item.requiredTime?.trim()))
        .map((item, hourlyPricingIndex) => ({
          id: `${item.requiredTime}-${staffPricingIndex}-${hourlyPricingIndex}`,
          label: item.requiredTime ?? '',
          pricing: {
            actualPrice: Number(staffPricing.actualPrice ?? 0),
            ourPrice: Number(staffPricing.ourPrice ?? 0),
            minimumStaffCount: Number(item.minimumStaffCount ?? 1),
            maximumStaffCount: Number(
              item.maximumStaffCount ?? item.minimumStaffCount ?? 1,
            ),
            requiredTime: item.requiredTime ?? '',
            hourActualPrice: Number(item.hourActualPrice ?? 0),
            hourOurPrice: Number(item.hourOurPrice ?? 0),
          },
        }));

      return [...options, ...mappedOptions];
    }, []);
  }, [selectedVariation?.staffPricing, showStaffBasedOptions]);
  const selectedDuration = serviceDurationOptions.find(
    item => item.id === selectedDurationId,
  );
  const selectedStaffPricing = selectedDuration?.pricing;
  const minimumStaffCount = selectedStaffPricing
    ? Math.max(1, Number(selectedStaffPricing.minimumStaffCount ?? 1))
    : 0;
  const maximumStaffCount = selectedStaffPricing
    ? Math.max(
        minimumStaffCount,
        Number(selectedStaffPricing.maximumStaffCount ?? minimumStaffCount),
      )
    : 0;
  const canDecreaseStaff = staffCount > minimumStaffCount;
  const canIncreaseStaff =
    Boolean(selectedStaffPricing) && staffCount < maximumStaffCount;
  const variationPrice = Number(
    selectedPlan?.price ?? packageDetails?.pricing?.singlePrice?.ourPrice ?? 0,
  );
  const variationActualPrice = Number(
    selectedPlan?.oldPrice ??
      packageDetails?.pricing?.singlePrice?.actualPrice ??
      0,
  );
  // Duration Price (charged once) = the per-hour "hourOurPrice" field.
  const staffPricingPrice = Number(selectedStaffPricing?.hourOurPrice ?? 0);
  const staffPricingActualPrice = Number(
    selectedStaffPricing?.hourActualPrice ?? 0,
  );
  // Staff Hourly Price (charged per staff, per hour) = the staff-tier "ourPrice".
  const hourlyStaffPrice = Number(selectedStaffPricing?.ourPrice ?? 0);
  const hourlyStaffActualPrice = Number(selectedStaffPricing?.actualPrice ?? 0);
  // Service Hours = hours of the selected duration (e.g. "2 Hours" -> 2). Per the
  // confirmed pricing logic the staff hourly charge is applied for every staff
  // member AND every service hour: Staff Hourly Price x Number of Staff x Hours.
  const serviceHours = parseDurationHours(selectedDuration?.label);
  const singlePackagePrice =
    Number(packageDetails?.pricing?.singlePrice?.ourPrice ?? 0) + materialCost;
  const singlePackageActualPrice =
    Number(packageDetails?.pricing?.singlePrice?.actualPrice ?? 0) +
    materialCost;
  const showSinglePackageActualPrice =
    singlePackageActualPrice > singlePackagePrice;
  // Service Price = Variant Price + Duration Price
  //               + (Staff Hourly Price x Number of Staff x Service Hours)
  // Final Payable Amount = Service Price + Material Price (if applicable).
  const totalPrice = selectedPlan
    ? showStaffBasedOptions
      ? variationPrice +
        staffPricingPrice +
        hourlyStaffPrice * staffCount * serviceHours +
        materialCost
      : variationPrice + materialCost
    : 0;
  const totalActualPrice = selectedPlan
    ? showStaffBasedOptions
      ? variationActualPrice +
        staffPricingActualPrice +
        hourlyStaffActualPrice * staffCount * serviceHours +
        materialCost
      : variationActualPrice + materialCost
    : 0;
  const showTotalActualPrice = totalActualPrice > totalPrice;
  const selectedPackageId = packageDetails?.packageId ?? packageId;
  const addedCartDetails =
    packageDetails?.cartItem ??
    packageDetails?.cartDetails ??
    packageDetails?.addedCartItem;
  const addedCartItemId =
    addedCartDetails?.cartItemId ??
    addedCartDetails?.id ??
    (addedCartDetails as any)?._id;
  // Only trust "already added to cart" when the API also gives us the cart item
  // id. Otherwise the item can't be updated, and treating it as added makes the
  // button "Update cart"/change-plan and fails with "Cart item id missing".
  const isAlreadyAddedToCart =
    normalizeBoolean(packageDetails?.alreadyAddedToCart) &&
    Boolean(addedCartItemId);
  const existingCartSelection: any = React.useMemo(
    () =>
      isEditCartMode
        ? editCartItem
        : isAlreadyAddedToCart
        ? addedCartDetails ?? { packageId: selectedPackageId }
        : undefined,
    [
      addedCartDetails,
      editCartItem,
      isAlreadyAddedToCart,
      isEditCartMode,
      selectedPackageId,
    ],
  );
  const existingCartSelectionPlanName =
    existingCartSelection?.property ??
    existingCartSelection?.propertyType ??
    existingCartSelection?.planName ??
    existingCartSelection?.variationName ??
    '';
  const existingCartSelectionKey = existingCartSelection
    ? [
        isEditCartMode ? 'edit' : 'added',
        packageId,
        existingCartSelection?.cartItemId ??
          existingCartSelection?.id ??
          existingCartSelection?._id ??
          '',
        existingCartSelectionPlanName,
        existingCartSelection?.duration ??
          existingCartSelection?.durationValue ??
          '',
        existingCartSelection?.staffCount ?? '',
        getCartMaterialType(existingCartSelection) ?? '',
      ].join('|')
    : '';
  const existingCartItemId =
    existingCartSelection?.cartItemId ??
    existingCartSelection?.id ??
    existingCartSelection?._id;
  const addedCartPrice =
    addedCartDetails?.price ??
    addedCartDetails?.totalPrice ??
    addedCartDetails?.ourPrice;
  const selectedStickyPrice =
    addedCartPrice !== undefined && addedCartPrice !== null
      ? addedCartPrice
      : hasVariations
      ? totalPrice || variationPrice
      : singlePackagePrice;
  const selectedStickyPriceText = formatAedPrice(selectedStickyPrice);
  const selectedStickyPlanName =
    addedCartDetails?.property ??
    addedCartDetails?.propertyType ??
    addedCartDetails?.planName ??
    addedCartDetails?.variationName ??
    selectedPlan?.label ??
    packageDetails?.packageName ??
    '';
  const isStaffBasedPricingEnabled = Boolean(
    selectedVariation?.staffBasedPricingEnabled,
  );
  const canAddVariationToCart =
    Boolean(selectedPlan) &&
    (!showStaffBasedOptions || (Boolean(selectedDuration) && staffCount > 0));

  const loadMoreMaterials = React.useCallback(() => {
    if (!hasMoreMaterials) {
      return;
    }

    setVisibleMaterialCount(currentCount =>
      Math.min(currentCount + MATERIAL_PAGE_SIZE, materialItems.length),
    );
  }, [hasMoreMaterials, materialItems.length]);
  React.useEffect(() => {
    setWithMaterial(
      getCartMaterialType(existingCartSelection) ??
        packageDetails?.usingMaterial ??
        true,
    );
  }, [existingCartSelection, packageDetails?.usingMaterial]);
  React.useEffect(() => {
    if (!returnState || didRestoreReturnStateRef.current) {
      return;
    }

    if (hasVariations && !servicePlanOptions.length) {
      return;
    }

    didRestoreReturnStateRef.current = true;

    if (typeof returnState.withMaterial === 'boolean') {
      setWithMaterial(returnState.withMaterial);
    }

    const returnPlan = servicePlanOptions.find(
      item =>
        item.id === returnState.selectedPlanId ||
        normalizeText(item.label) ===
          normalizeText(returnState.selectedPlanLabel),
    );

    if (returnPlan) {
      setSelectedPlanId(returnPlan.id);
    }

    setReturnPlanRestored(true);
  }, [hasVariations, returnState, servicePlanOptions]);
  React.useEffect(() => {
    if (
      !returnState ||
      !returnPlanRestored ||
      didRestoreReturnDurationRef.current
    ) {
      return;
    }

    const hasReturnDuration = Boolean(
      returnState.selectedDurationId || returnState.selectedDurationLabel,
    );
    const returnDuration = serviceDurationOptions.find(
      item =>
        item.id === returnState.selectedDurationId ||
        normalizeText(item.label) ===
          normalizeText(returnState.selectedDurationLabel) ||
        parseDurationHours(item.label) ===
          parseDurationHours(returnState.selectedDurationLabel),
    );

    if (hasReturnDuration && !returnDuration) {
      return;
    }

    didRestoreReturnDurationRef.current = true;

    if (returnDuration) {
      setSelectedDurationId(returnDuration.id);
    }

    if (typeof returnState.staffCount === 'number') {
      requestAnimationFrame(() => {
        setStaffCount(returnState.staffCount ?? 0);
      });
    }

    setReturnDurationRestored(true);
  }, [returnPlanRestored, returnState, serviceDurationOptions]);
  React.useEffect(() => {
    setVisibleMaterialCount(MATERIAL_PAGE_SIZE);
  }, [materialItems]);
  React.useEffect(() => {
    // A selection that still exists in the current options is kept. This is what
    // preserves a manual choice, a plan restored after login, and a plan
    // prefilled while editing a cart item — the default never overrides them.
    if (servicePlanOptions.some(item => item.id === selectedPlanId)) {
      return;
    }

    // The selection belongs to a previously viewed package (this screen instance
    // is reused across packages) — drop it along with everything derived from it.
    if (selectedPlanId) {
      setSelectedPlanId('');
      setSelectedDurationId('');
      setStaffCount(0);
      return;
    }

    // No services yet, or none at all: leave the existing empty state alone.
    if (!servicePlanOptions.length) {
      return;
    }

    // Coming back from login restores the plan the user had already chosen.
    if (returnState && !returnPlanRestored) {
      return;
    }

    // Editing a cart item prefills that item's plan from its own effect.
    const isAwaitingCartPrefill =
      Boolean(existingCartSelectionKey) &&
      prefilledExistingSelectionKeyRef.current !== existingCartSelectionKey;

    if (isAwaitingCartPrefill) {
      return;
    }

    // Nothing selected and nothing to restore → open on the first available
    // service so the sheet never loads with an empty "Select service for".
    setSelectedPlanId(servicePlanOptions[0].id);
  }, [
    existingCartSelectionKey,
    returnPlanRestored,
    returnState,
    selectedPlanId,
    servicePlanOptions,
  ]);
  React.useEffect(() => {
    if (returnState?.openPlanSheet && !returnDurationRestored) {
      return;
    }

    if (!showStaffBasedOptions) {
      setSelectedDurationId('');
      setStaffCount(0);
      return;
    }

    // A selection that still exists in the current plan's options is kept — this
    // is what lets the user switch duration and what preserves the duration
    // restored when editing a cart item.
    if (serviceDurationOptions.some(item => item.id === selectedDurationId)) {
      return;
    }

    // A single option has nothing to disambiguate, so select it without waiting
    // on the cart prefill below. That wait exists only to stop the sheet
    // flashing the wrong hours while editing a cart item — impossible with one
    // option, and waiting is what left it unselected when editing from the cart.
    if (serviceDurationOptions.length === 1) {
      setSelectedDurationId(serviceDurationOptions[0].id);
      return;
    }

    // While editing a cart item the stored duration is prefilled by its own
    // effect; defaulting here first would make the sheet flash the wrong hours.
    const isAwaitingCartPrefill =
      Boolean(existingCartSelectionKey) &&
      prefilledExistingDurationKeyRef.current !== existingCartSelectionKey;

    if (isAwaitingCartPrefill) {
      return;
    }

    // Otherwise fall back to the first available duration so the sheet always
    // opens on a valid, priced option instead of an empty selection.
    const defaultDurationId = serviceDurationOptions[0]?.id ?? '';
    setSelectedDurationId(defaultDurationId);

    if (!defaultDurationId) {
      setStaffCount(0);
    }
  }, [
    existingCartSelectionKey,
    returnDurationRestored,
    returnState?.openPlanSheet,
    selectedDurationId,
    serviceDurationOptions,
    showStaffBasedOptions,
  ]);
  React.useEffect(() => {
    if (!showStaffBasedOptions || !selectedStaffPricing) {
      return;
    }

    setStaffCount(currentCount =>
      Math.min(Math.max(currentCount, minimumStaffCount), maximumStaffCount),
    );
  }, [
    maximumStaffCount,
    minimumStaffCount,
    selectedStaffPricing,
    showStaffBasedOptions,
  ]);
  const fetchPackageDetails = React.useCallback(() => {
    setHasPackageDetailsError(false);
    dispatch(
      getPackageDetailsRequest({
        packageId: packageId || undefined,
        callBack: (response: unknown) => {
          console.log('PACKAGE_DETAILS_SCREEN_RESPONSE ===>', response);
        },
        errCallBack: (error: unknown) => {
          console.log('PACKAGE_DETAILS_SCREEN_ERROR ===>', error);
          setHasPackageDetailsError(true);
        },
      }),
    );
  }, [dispatch, packageId]);
  useFocusEffect(fetchPackageDetails);
  React.useEffect(() => {
    if (
      !hasVariations ||
      !existingCartSelection ||
      !existingCartSelectionKey ||
      !servicePlanOptions.length ||
      prefilledExistingSelectionKeyRef.current === existingCartSelectionKey
    ) {
      return;
    }

    const matchedPlan = servicePlanOptions.find(
      item =>
        normalizeText(item.label) ===
        normalizeText(existingCartSelectionPlanName),
    );

    if (matchedPlan && selectedPlanId !== matchedPlan.id) {
      setSelectedPlanId(matchedPlan.id);
    }

    const existingMaterialType = getCartMaterialType(existingCartSelection);

    if (typeof existingMaterialType === 'boolean') {
      setWithMaterial(existingMaterialType);
    }

    prefilledExistingSelectionKeyRef.current = existingCartSelectionKey;
  }, [
    existingCartSelection,
    existingCartSelectionKey,
    existingCartSelectionPlanName,
    hasVariations,
    selectedPlanId,
    servicePlanOptions,
  ]);
  React.useEffect(() => {
    if (
      !hasVariations ||
      !existingCartSelection ||
      !existingCartSelectionKey ||
      !showStaffBasedOptions ||
      // Prefill the cart's duration/staff only once per cart selection. Without
      // this guard the effect re-runs on every duration change and forces the
      // selection back to the duration stored on the cart item, so switching
      // duration while editing a cart item never sticks.
      prefilledExistingDurationKeyRef.current === existingCartSelectionKey
    ) {
      return;
    }

    // Options arrive with the package details — wait for them rather than
    // marking the prefill done against an empty list.
    if (!serviceDurationOptions.length) {
      return;
    }

    const matchedDuration = serviceDurationOptions.find(
      item =>
        parseDurationHours(item.label) ===
        Number(
          existingCartSelection.duration ??
            existingCartSelection.durationValue ??
            0,
        ),
    );

    // Marked as handled either way, so a cart duration that no longer exists
    // falls through to the default instead of leaving the selection empty.
    prefilledExistingDurationKeyRef.current = existingCartSelectionKey;

    if (!matchedDuration) {
      return;
    }

    if (selectedDurationId !== matchedDuration.id) {
      setSelectedDurationId(matchedDuration.id);
    }

    if (existingCartSelection.staffCount) {
      setStaffCount(Number(existingCartSelection.staffCount));
    }
  }, [
    existingCartSelection,
    existingCartSelectionKey,
    hasVariations,
    selectedDurationId,
    serviceDurationOptions,
    showStaffBasedOptions,
  ]);
  useFocusEffect(
    React.useCallback(() => {
      if (
        !packageDetails ||
        !hasVariations ||
        !existingCartSelection ||
        // Without a real cart item id we cannot update — don't enter change-plan
        // mode (it would make the button "Update cart" and then fail with
        // "Cart item id missing"). Treat it as a fresh add instead.
        !existingCartItemId ||
        !existingCartSelectionKey ||
        openedExistingSelectionKeyRef.current === existingCartSelectionKey
      ) {
        return undefined;
      }

      const presentExistingSelectionSheet = () => {
        if (
          openedExistingSelectionKeyRef.current === existingCartSelectionKey
        ) {
          return;
        }

        openedExistingSelectionKeyRef.current = existingCartSelectionKey;
        setChangePlanMode(true);
        bottomSheetRef.current?.present();
      };

      const interaction = InteractionManager.runAfterInteractions(() => {
        requestAnimationFrame(presentExistingSelectionSheet);
      });
      const openSheetTimeout = setTimeout(() => {
        requestAnimationFrame(presentExistingSelectionSheet);
      }, 350);

      return () => {
        interaction.cancel?.();
        clearTimeout(openSheetTimeout);
        if (
          openedExistingSelectionKeyRef.current === existingCartSelectionKey
        ) {
          openedExistingSelectionKeyRef.current = null;
        }
      };
    }, [
      existingCartItemId,
      existingCartSelection,
      existingCartSelectionKey,
      hasVariations,
      packageDetails,
    ]),
  );
  useFocusEffect(
    React.useCallback(() => {
      if (
        !returnState?.openPlanSheet ||
        !hasVariations ||
        !packageDetails ||
        !returnPlanRestored ||
        !returnDurationRestored ||
        didOpenReturnSheetRef.current
      ) {
        return undefined;
      }

      const presentReturnSheet = () => {
        if (didOpenReturnSheetRef.current) {
          return;
        }

        didOpenReturnSheetRef.current = true;
        bottomSheetRef.current?.present();
      };

      const interaction = InteractionManager.runAfterInteractions(() => {
        requestAnimationFrame(presentReturnSheet);
      });
      const openSheetTimeout = setTimeout(() => {
        requestAnimationFrame(presentReturnSheet);
      }, 350);
      const retryOpenSheetTimeout = setTimeout(() => {
        requestAnimationFrame(presentReturnSheet);
      }, 800);

      return () => {
        interaction.cancel?.();
        clearTimeout(openSheetTimeout);
        clearTimeout(retryOpenSheetTimeout);
      };
    }, [
      hasVariations,
      packageDetails,
      returnDurationRestored,
      returnPlanRestored,
      returnState?.openPlanSheet,
    ]),
  );
  const renderMaterialItem: ListRenderItem<MaterialItem> = ({ item }) => (
    <View style={styles.materialItem}>
      <View style={styles.materialImageWrap}>
        <MaterialImage source={item.image} />
      </View>
      <AppText
        style={styles.materialItemTitle}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {item.title}
      </AppText>
      {item.quantity ? (
        <AppText style={styles.materialItemQuantity} numberOfLines={1}>
          {item.unit ? ` ${item.quantity} ${item.unit}` : ` ${item.quantity}`}
        </AppText>
      ) : null}
    </View>
  );

  const openPlanSheet = (mode: 'add' | 'update' = 'add') => {
    setChangePlanMode(mode === 'update');
    bottomSheetRef.current?.present();
  };

  const renderBackdrop = React.useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.55}
        pressBehavior="close"
      />
    ),
    [],
  );

  const buildAddToCartPayload = () => {
    const payloadPackageId = Number(selectedPackageId);

    if (isSinglePricePackage) {
      return {
        packageId: payloadPackageId,
        materialType: isMaterialSelected,
      };
    }

    const payload: {
      packageId: number;
      propertyType: string;
      materialType: boolean;
      staffCount?: number;
      duration?: number;
      durationUnit?: string;
    } = {
      packageId: payloadPackageId,
      propertyType: hasVariations ? selectedPlan?.label ?? '' : '',
      materialType: isMaterialSelected,
    };

    if (hasVariations && isStaffBasedPricingEnabled) {
      payload.staffCount = staffCount;
      payload.duration = parseDurationHours(selectedDuration?.label);
      payload.durationUnit = 'HOURS';
    }

    return payload;
  };

  // Mirrors the fields the cart screen reads off an API cart item, using the
  // values this screen already displays. No price is recomputed here — the
  // amounts are the ones the user just saw on the package.
  const buildGuestCartDisplay = (payload: any) => ({
    packageId: selectedPackageId,
    priceType: packageDetails?.priceType,
    packageName: packageTitle,
    categoryName: packageDetails?.categoryName,
    ourPrice: isSinglePricePackage ? singlePackagePrice : totalPrice,
    actualPrice: isSinglePricePackage
      ? singlePackageActualPrice
      : totalActualPrice,
    propertyType: payload?.propertyType || undefined,
    materialType: isMaterialSelected,
    staffCount: payload?.staffCount,
    duration: payload?.duration,
    durationUnit: payload?.durationUnit,
    monthSubscription: Boolean(packageDetails?.monthSubscription),
  });

  const getGuestCartItemId = (cartItemId?: string | number | null) =>
    isGuestCartItemId(cartItemId) ? String(cartItemId) : '';

  const existingInitialPayload = React.useMemo(
    () =>
      normalizeCartPayloadForCompare({
        packageId: Number(selectedPackageId),
        propertyType: isSinglePricePackage
          ? ''
          : existingCartSelection?.propertyType ??
            existingCartSelection?.property ??
            existingCartSelectionPlanName,
        materialType:
          getCartMaterialType(existingCartSelection) ??
          packageDetails?.usingMaterial,
        staffCount: isSinglePricePackage
          ? undefined
          : existingCartSelection?.staffCount,
        duration: isSinglePricePackage
          ? undefined
          : existingCartSelection?.duration ??
            existingCartSelection?.durationValue,
        durationUnit: isSinglePricePackage
          ? undefined
          : existingCartSelection?.durationUnit || 'HOURS',
      }),
    [
      existingCartSelection,
      existingCartSelectionPlanName,
      isSinglePricePackage,
      packageDetails?.usingMaterial,
      selectedPackageId,
    ],
  );
  const currentComparablePayload = normalizeCartPayloadForCompare(
    buildAddToCartPayload(),
  );
  const hasCartEditChanges =
    !existingCartSelection ||
    JSON.stringify(currentComparablePayload) !==
      JSON.stringify(existingInitialPayload);
  // An update is impossible without a real cart item id, so gate the WHOLE
  // update decision on it. This also neutralises a stale isChangePlanMode
  // carried over from a previously viewed package that WAS in the cart (the
  // screen instance is reused across package navigations), which would otherwise
  // make a fresh add show "Update cart" and fail with "Cart item id missing".
  const shouldUpdateCartItem =
    Boolean(existingCartItemId) &&
    (isEditCartMode ||
      isChangePlanMode ||
      (isAlreadyAddedToCart && hasCartEditChanges));
  const cartActionButtonText = shouldUpdateCartItem
    ? 'Update cart'
    : 'Add to cart';

  if (isPackageDetailsLoading || !isCurrentPackageLoaded) {
    if (hasPackageDetailsError && !isPackageDetailsLoading) {
      return <PackageUnavailableState onRedirectHome={redirectToHome} />;
    }

    return <PackageDetailsSkeleton />;
  }

  const handleAddToCart = async () => {
    if (!selectedPackageId) {
      showToast('error', 'Package id missing. Please try again', '');
      return;
    }

    if (!isSinglePricePackage && hasVariations && !canAddVariationToCart) {
      showToast('error', 'Please select service plan details', '');
      return;
    }

    const payload = buildAddToCartPayload();

    const storedAccessToken = (
      await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN)
    )?.trim();

    // Guests keep the cart on the device — the cart API is user-scoped, so the
    // item is replayed against it once they sign in at checkout.
    if (!storedAccessToken) {
      const guestDisplay = buildGuestCartDisplay(payload);
      // Re-adding a package the guest cart already holds edits that entry, so
      // the device cart matches the server's one-item-per-package behaviour.
      const editingGuestItemId =
        getGuestCartItemId(existingCartItemId) ||
        guestItems.find(
          item => String(item.payload?.packageId) === String(payload.packageId),
        )?.localId ||
        '';

      if (editingGuestItemId) {
        dispatch(
          updateGuestCartItem({
            localId: editingGuestItemId,
            payload,
            display: { ...guestDisplay, id: editingGuestItemId },
          }),
        );
        showToast('success', 'Cart updated', '');
      } else {
        const localId = `${GUEST_CART_ITEM_PREFIX}${Date.now()}`;
        dispatch(
          addGuestCartItem({
            localId,
            payload,
            display: { ...guestDisplay, id: localId },
          }),
        );
        showToast('success', 'Package added to cart', '');
      }

      bottomSheetRef.current?.dismiss();
      navigateWithoutDuplicates(navigation, 'cart', {
        backBehavior: 'goBack',
      });
      return;
    }

    console.log('ADD_CART_ITEM_PAYLOAD ===>', payload);
    console.log('CART_ACTION_STATE ===>', {
      isAlreadyAddedToCart,
      isEditCartMode,
      isChangePlanMode,
      shouldUpdateCartItem,
      existingCartItemId,
      addedCartItemId,
      hasAddedCartDetails: Boolean(addedCartDetails),
      alreadyAddedFlag: packageDetails?.alreadyAddedToCart,
    });

    if (shouldUpdateCartItem) {
      if (!existingCartItemId) {
        showToast('error', 'Cart item id missing. Please try again', '');
        return;
      }

      if (!hasCartEditChanges) {
        bottomSheetRef.current?.dismiss();
        navigateWithoutDuplicates(navigation, 'cart', {
          backBehavior: 'goBack',
        });
        return;
      }

      console.log('UPDATE_CART_ITEM_PAYLOAD ===>', payload);
      dispatch(
        updateCartItemRequest({
          cartItemId: existingCartItemId,
          data: payload,
          callBack: (response: any) => {
            console.log('UPDATE_CART_ITEM_RESULT ===>', response);
            showToast('success', 'Cart updated', '');
            bottomSheetRef.current?.dismiss();
            navigateWithoutDuplicates(navigation, 'cart', {
              backBehavior: 'goBack',
            });
          },
          errCallBack: (error: any) => {
            console.log('UPDATE_CART_ITEM_ERROR ===>', error);
            showToast('error', getCartMutationErrorMessage(error), '');
          },
        }),
      );
      return;
    }

    dispatch(
      addCartItemRequest({
        data: payload,
        callBack: (response: any) => {
          console.log('ADD_CART_ITEM_RESULT ===>', response);
          showToast('success', 'Package added to cart', '');
          bottomSheetRef.current?.dismiss();
          navigateWithoutDuplicates(navigation, 'cart', {
            backBehavior: 'goBack',
          });
        },
        errCallBack: (error: any) => {
          console.log('ADD_CART_ITEM_ERROR ===>', error);
          showToast('error', getCartMutationErrorMessage(error), '');
        },
      }),
    );
  };

  return (
    <GestureHandlerRootView
      style={styles.screen}
      testID={`package-details-${packageId || 'empty'}`}
    >
      <BottomSheetModalProvider>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.content,
            {
              paddingBottom: isAlreadyAddedToCart
                ? verticalScale(130)
                : verticalScale(90),
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <ServiceImage
            source={heroImage}
            variant={useFallbackHeroBanner ? 'fallbackBanner' : 'hero'}
            containerStyle={
              useFallbackHeroBanner ? styles.fallbackHeroContainer : undefined
            }
            fallbackImageStyle={
              useFallbackHeroBanner ? styles.fallbackHeroImage : undefined
            }
          />

          <View style={styles.afterHeroSection}>
            <View style={styles.detailsPanel}>
              <AppText
                weight="semibold"
                size={22}
                color={COLORS.black2}
                style={styles.title}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {packageTitle}
              </AppText>
              <View style={styles.ratingRow}>
                <StarIcon width={18} height={18} />
                <AppText style={styles.ratingText}>
                  {Number(packageDetails?.averageRating ?? 0).toFixed(1)}
                </AppText>
                <AppText style={styles.reviewText}>
                  ({packageDetails?.reviewCount ?? 0} reviews)
                </AppText>
              </View>
              <ExpandableText
                text={packageOverview}
                style={styles.description}
              />
            </View>

            <View style={styles.body}>
              {showMaterialCard ? (
                <View style={styles.materialCard}>
                  <View style={styles.materialHeader}>
                    <View style={styles.materialCopy}>
                      <AppText style={styles.materialTitle}>
                        {isMaterialSelected
                          ? 'With - Material'
                          : 'Without - Material'}
                      </AppText>
                      <AppText style={styles.materialDescription}>
                        Stress-free solution. We supply everything from
                        professional tools to necessary consumables.
                      </AppText>
                      <AppText style={styles.materialNote}>
                        *Pricing varies by material option.
                      </AppText>
                    </View>
                    {/* Nothing to opt into when the selected variation carries
                        no materials — the toggle is disabled and shown off so
                        it cannot disagree with the price or the payload. */}
                    <Pressable
                      onPress={() => setWithMaterial(current => !current)}
                      disabled={!hasApplicableMaterials}
                      style={!hasApplicableMaterials && styles.disabledToggle}
                      hitSlop={8}
                    >
                      {isMaterialSelected ? (
                        <ToggleIcon width={56} height={32} />
                      ) : (
                        <UntoggleIcon width={56} height={32} />
                      )}
                    </Pressable>
                  </View>

                  <View style={styles.sectionPill}>
                    <AppText style={styles.sectionPillText}>
                      Materials we'll use
                    </AppText>
                  </View>

                  <FlatList
                    data={visibleMaterials}
                    horizontal
                    renderItem={renderMaterialItem}
                    keyExtractor={item => item.id}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.materialList}
                    onEndReached={loadMoreMaterials}
                    onEndReachedThreshold={0.4}
                    nestedScrollEnabled
                  />
                </View>
              ) : null}

              {hasIncludedItems ? (
                <View style={styles.inclusionCard}>
                  <AppText style={styles.inclusionTitle}>
                    What’s Included
                  </AppText>
                  <View style={styles.inclusionListBox}>
                    {mappedIncludedItems.map((item, index) => (
                      <View
                        key={`included-${item}-${index}`}
                        style={styles.inclusionRow}
                      >
                        <SuccessTickIcon width={18} height={18} />
                        <AppText
                          style={styles.inclusionText}
                          // numberOfLines={1}
                          // ellipsizeMode="tail"
                        >
                          {item}
                        </AppText>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {hasNotIncludedItems ? (
                <View style={styles.inclusionCard}>
                  <AppText style={styles.inclusionTitle}>
                    What’s Not Included
                  </AppText>
                  <View style={styles.inclusionListBox}>
                    {mappedNotIncludedItems.map((item, index) => (
                      <View
                        key={`not-included-${item}-${index}`}
                        style={styles.inclusionRow}
                      >
                        <WrongTickIcon width={18} height={18} />
                        <AppText
                          style={styles.inclusionText}
                          // numberOfLines={1}
                          // ellipsizeMode="tail"
                        >
                          {item}
                        </AppText>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {hasServiceSteps ? (
                <ServiceWorks
                  style={styles.serviceWorksSection}
                  steps={serviceSteps}
                />
              ) : null}

              <NotFindingQuoteCard
                style={styles.quoteSection}
                onPress={handleQuotePress}
              />
              {hasFareedaStandards ? (
                <FareedaStandards
                  style={styles.standardsSection}
                  data={fareedaStandards}
                />
              ) : null}
              {hasFaqItems ? (
                <PackageFaq style={styles.faqSection} data={faqItems} />
              ) : null}
              <CustomerTestimonials style={styles.testimonialSection} />
            </View>
          </View>
        </ScrollView>

        {isAlreadyAddedToCart ? (
          <View style={styles.selectedPlanWrap}>
            <View style={styles.selectedPlanHeader}>
              <AppText style={styles.selectedPlanHeading}>
                Selected plan
              </AppText>
              {hasVariations ? (
                <Pressable
                  style={styles.changePlanButton}
                  onPress={() => openPlanSheet('update')}
                >
                  <AppText style={styles.changePlanText}>Change plan</AppText>
                  <EditIcon width={14} height={14} />
                </Pressable>
              ) : null}
            </View>
            <View style={styles.selectedPlanCard}>
              <View style={styles.selectedPlanCopy}>
                <AppText style={styles.selectedPlanAmount}>
                  {selectedStickyPriceText}
                </AppText>
                {selectedStickyPlanName ? (
                  <View style={styles.selectedPlanMetaRow}>
                    <PlanGridIcon width={12} height={12} />
                    <AppText
                      style={styles.selectedPlanName}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      {selectedStickyPlanName}
                    </AppText>
                  </View>
                ) : null}
              </View>
              <Pressable
                disabled={
                  shouldUpdateCartItem &&
                  (addCartItemIsLoading || updateCartItemIsLoading)
                }
                style={[
                  styles.selectedPlanViewCartButton,
                  shouldUpdateCartItem &&
                    (addCartItemIsLoading || updateCartItemIsLoading) &&
                    styles.disabledAddToCartButton,
                ]}
                onPress={() => {
                  if (shouldUpdateCartItem) {
                    handleAddToCart();
                    return;
                  }

                  navigation.navigate('cart', { backBehavior: 'goBack' });
                }}
              >
                <AppText style={styles.selectedPlanViewCartText}>
                  {shouldUpdateCartItem ? cartActionButtonText : 'View cart'}
                </AppText>
              </Pressable>
            </View>
          </View>
        ) : hasVariations ? (
          <View style={styles.stickyPlanCard}>
            <View style={styles.stickyPlanCopy}>
              <AppText style={styles.stickyPlanTitle}>
                Choose your perfect service plan
              </AppText>
              <AppText style={styles.stickyPlanDescription}>
                Customize your booking based on property type, duration, and
                staff requirements.
              </AppText>
            </View>
            <Pressable
              style={styles.viewPlanButton}
              onPress={() => openPlanSheet('add')}
            >
              <AppText style={styles.viewPlanButtonText}>View plan</AppText>
            </Pressable>
          </View>
        ) : (
          <View style={[styles.stickyPlanCard, styles.singleStickyPlanCard]}>
            <View style={styles.stickyPlanCopy}>
              <View style={styles.singlePriceRow}>
                <AppText style={styles?.amount}>
                  AED {singlePackagePrice}
                </AppText>
                {showSinglePackageActualPrice ? (
                  <AppText style={styles.singleActualPrice}>
                    AED {singlePackageActualPrice}
                  </AppText>
                ) : null}
              </View>
              <AppText style={styles.packageName}>
                {packageDetails?.packageName}
              </AppText>
            </View>
            <Pressable
              disabled={addCartItemIsLoading || updateCartItemIsLoading}
              style={[
                styles.viewPlanButton,
                (addCartItemIsLoading || updateCartItemIsLoading) &&
                  styles.disabledAddToCartButton,
              ]}
              onPress={handleAddToCart}
            >
              <AppText style={styles.viewPlanButtonText}>
                {cartActionButtonText}
              </AppText>
            </Pressable>
          </View>
        )}

        <BottomSheetModal
          ref={bottomSheetRef}
          index={0}
          enableDynamicSizing
          enablePanDownToClose
          enableOverDrag={false}
          enableHandlePanningGesture
          enableContentPanningGesture
          detached
          activeOffsetY={[-5, 5]}
          failOffsetX={[-24, 24]}
          animationConfigs={sheetAnimationConfigs}
          backdropComponent={renderBackdrop}
          // The library's own handle, styled to match the previous custom one.
          // A Pressable handle claims the touch through the press responder, so
          // the pan only begins once the press gives up — that is the delay felt
          // when starting a drag from the handle.
          handleStyle={styles.sheetHandleWrap}
          handleIndicatorStyle={styles.sheetHandle}
          // No containerStyle: zIndex/elevation on the animated container makes
          // Android re-composite that layer every frame of the drag.
          backgroundStyle={styles.sheetBackground}
        >
          <BottomSheetView
            style={styles.sheetContent}
            collapsable={false}
            renderToHardwareTextureAndroid
            needsOffscreenAlphaCompositing
          >
            <View style={styles.sheetIntro}>
              <View style={styles.sheetTitleWrap}>
                <AppText style={styles.sheetTitle}>
                  Choose your perfect service plan
                </AppText>
                <AppText style={styles.sheetSubtitle}>
                  Customize your booking based on property type, duration, and
                  staff requirements.
                </AppText>
              </View>
              <View style={styles.sheetCleanerIconWrap}>
                <CleanerIcon height={90} width={90} />
              </View>
            </View>

            <View style={styles.sheetDivider} />

            <View style={styles.sheetSection}>
              <View style={styles.optionLabelRow}>
                <PlanGridIcon width={14} height={14} />
                <AppText style={styles.optionLabel}>Select service for</AppText>
              </View>
              {/* Gesture-handler FlatList, not the react-native one: it runs on
                  a native gesture handler, so the sheet's pan can coordinate
                  with it and a horizontal swipe no longer competes with the
                  top-to-bottom close gesture. */}
              <GestureFlatList
                data={servicePlanOptions}
                horizontal
                // Android defaults this to true, which detaches items it thinks
                // are off-screen. Inside the sheet that calculation runs against
                // a view being transformed, so during a drag it detaches cards
                // that are actually visible — the white flash. iOS defaults to
                // false, which is why the flicker is Android-only.
                removeClippedSubviews={false}
                keyExtractor={item => item.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.planRow}
                renderItem={({ item }) => {
                  const isSelected = selectedPlanId === item.id;
                  // A price of 0 (or a missing/non-numeric value) means there is
                  // nothing to show — rendering "AED 0" reads as a real price.
                  const showOldPrice = Number(item.oldPrice) > 0;
                  const showPrice = Number(item.price) > 0;

                  return (
                    <Pressable
                      style={[
                        styles.planCard,
                        isSelected && styles.planCardSelected,
                      ]}
                      onPress={() => {
                        setSelectedPlanId(item.id);
                        setSelectedDurationId('');
                        setStaffCount(0);
                      }}
                    >
                      <AppText
                        style={[
                          styles.planTitle,
                          isSelected && styles.selectedOptionText,
                        ]}
                        numberOfLines={1}
                        // ellipsizeMode="tail"
                      >
                        {truncateLabel(item.label)}
                      </AppText>

                      {showOldPrice ? (
                        <AppText
                          style={[
                            styles.planOldPrice,
                            isSelected && styles.selectedMutedText,
                          ]}
                        >
                          AED {item.oldPrice}
                        </AppText>
                      ) : null}

                      {showPrice ? (
                        <AppText
                          style={[
                            styles.planPrice,
                            isSelected && styles.selectedOptionText,
                          ]}
                        >
                          AED {item.price}
                        </AppText>
                      ) : null}
                    </Pressable>
                  );
                }}
              />
            </View>

            {showStaffBasedOptions ? (
              <>
                <View style={styles.sheetSection}>
                  <View style={styles.optionLabelRow}>
                    <ClockIcon width={14} height={14} />
                    <AppText style={styles.optionLabel}>
                      Select service duration
                    </AppText>
                  </View>
                  <GestureFlatList
                    data={serviceDurationOptions}
                    horizontal
                    removeClippedSubviews={false}
                    keyExtractor={item => item.id}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.durationRow}
                    renderItem={({ item }) => {
                      const isSelected = selectedDurationId === item.id;
                      return (
                        <Pressable
                          key={item.id}
                          style={[
                            styles.durationChip,
                            isSelected && styles.durationChipSelected,
                          ]}
                          onPress={() => {
                            const minimumCount = Math.max(
                              1,
                              Number(item.pricing.minimumStaffCount ?? 1),
                            );
                            setSelectedDurationId(item.id);
                            setStaffCount(minimumCount);
                          }}
                        >
                          <Image
                            source={require('../../assets/clock.png')}
                            style={styles.durationIcon}
                            tintColor={isSelected ? COLORS.white : COLORS.grey}
                          />
                          <AppText
                            style={[
                              styles.durationText,
                              isSelected && styles.selectedOptionText,
                            ]}
                          >
                            {formatDurationLabel(item.label)}
                          </AppText>
                        </Pressable>
                      );
                    }}
                  />
                </View>

                {selectedDuration && (
                  <View style={styles.sheetSection}>
                    <View style={styles.optionLabelRow}>
                      <PeopleIcon width={14} height={14} />
                      <AppText style={styles.optionLabel}>
                        Choose Required Staffs
                      </AppText>
                    </View>
                    <View style={styles.staffStepperRow}>
                      <Pressable
                        disabled={!canDecreaseStaff}
                        style={[
                          styles.stepButton,
                          !canDecreaseStaff && styles.disabledStepButton,
                        ]}
                        onPress={() =>
                          setStaffCount(current =>
                            Math.max(minimumStaffCount, current - 1),
                          )
                        }
                      >
                        <AppText
                          style={[
                            styles.stepButtonTextPrimary,
                            !canDecreaseStaff && styles.disabledStepButtonText,
                          ]}
                        >
                          -
                        </AppText>
                      </Pressable>
                      <View
                        style={[
                          styles.staffCountBox,
                          staffCount === 0 && styles.inactiveStaffCountBox,
                        ]}
                      >
                        <AppText
                          style={[
                            styles.staffCountText,
                            staffCount === 0 && styles.inactiveStaffCountText,
                          ]}
                        >
                          {staffCount}
                        </AppText>
                      </View>
                      <Pressable
                        disabled={!canIncreaseStaff}
                        style={[
                          styles.stepButton,
                          styles.stepButtonOutline,
                          !canIncreaseStaff && styles.disabledStepButton,
                        ]}
                        onPress={() =>
                          setStaffCount(current =>
                            Math.min(maximumStaffCount, current + 1),
                          )
                        }
                      >
                        <AppText
                          style={[
                            styles.stepButtonTextPrimary,
                            !canIncreaseStaff && styles.disabledStepButtonText,
                          ]}
                        >
                          +
                        </AppText>
                      </Pressable>
                    </View>
                  </View>
                )}
              </>
            ) : null}

            <View style={styles.cartSummary}>
              <View>
                <View style={styles.summaryPriceRow}>
                  <AppText style={styles.summaryPrice}>
                    AED {totalPrice.toFixed(2)}
                  </AppText>
                  {showTotalActualPrice ? (
                    <AppText style={styles.summaryActualPrice}>
                      AED {totalActualPrice.toFixed(2)}
                    </AppText>
                  ) : null}
                </View>
                <View style={styles.summaryMetaRow}>
                  {showStaffBasedOptions ? (
                    <>
                      <View style={styles.summaryMetaItem}>
                        <PlanGridIcon width={13} height={13} />
                        <AppText
                          style={styles.summaryMetaText}
                          numberOfLines={1}
                        >
                          {truncateText(
                            selectedPlan?.label ?? '',
                            PLAN_LABEL_MAX_LENGTH,
                          )}
                        </AppText>
                      </View>
                      {staffCount !== 0 && (
                        <View style={styles.summaryMetaUnit}>
                          <View style={styles.summaryMetaDivider} />
                          <View style={styles.summaryMetaItem}>
                            <PeopleIcon width={13} height={13} />
                            <AppText style={styles.summaryMetaText}>
                              {staffCount} staffs
                            </AppText>
                          </View>
                        </View>
                      )}
                      {selectedDuration?.label !== undefined && (
                        <View style={styles.summaryMetaUnit}>
                          <View style={styles.summaryMetaDivider} />
                          <View style={styles.summaryMetaItem}>
                            <ClockIcon width={13} height={13} />
                            <AppText style={styles.summaryMetaText}>
                              {selectedDuration?.label}
                            </AppText>
                          </View>
                        </View>
                      )}
                    </>
                  ) : null}
                </View>
              </View>
              <Pressable
                disabled={
                  !canAddVariationToCart ||
                  addCartItemIsLoading ||
                  updateCartItemIsLoading
                }
                style={[
                  styles.addToCartButton,
                  (!canAddVariationToCart ||
                    addCartItemIsLoading ||
                    updateCartItemIsLoading) &&
                    styles.disabledAddToCartButton,
                ]}
                onPress={handleAddToCart}
              >
                <AppText style={styles.addToCartText}>
                  {cartActionButtonText}
                </AppText>
              </Pressable>
            </View>
          </BottomSheetView>
        </BottomSheetModal>
        {/* Toast lives outside the sheet on purpose. Inside, its container is
            always mounted and carries elevation 9999 (see the patch), which
            forces Android to re-composite the sheet's layer every frame of the
            drag. It still renders above the sheet from here. */}
        <ToastMessage />
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
};

export default PackageDetails;
