import React from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

import DotLocationIcon from '../../assets/svg/dot-location.svg';
import CallGreenIcon from '../../assets/svg/call-green.svg';
import MaximizeMapIcon from '../../assets/svg/maximize-map.svg';
import RedVanIcon from '../../assets/svg/red-van';
import ProfileIcon from '../../assets/svg/profile.svg';
import { AppText } from '../../components';
import { styles } from './styles';
import {
  BOOKING_TABS,
  BOOKING_TYPE_TABS,
  type BookingStatus,
  type BookingType,
} from './staticData';
import { QuotationBookingCard, StatusChip } from '../../components';
import { QuoteListItem } from '../../redux/slices/quoteSlice';
import { useQuotationBookings } from './useQuotationBookings';
import {
  getBookingsRequest,
  mapBookingItem,
  type BookingCard,
} from '../../redux/slices/bookingSlice';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { NavigationProp } from '../../routes';
import { COLORS } from '../../themes';
import { fetchLocation } from '../../utility/locationService';
import { fetchRoutesApiDetails } from '../bookingDetails/utils';
import { showToast } from '../../components/toastMessage';
import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import {
  connectBookingSocket,
  subscribeToBookingSlot,
  subscribeToUserBookings,
} from '../../components/sockets';
import { truncateText } from '../../utility/common';

// Opens the phone dialer with the assigned staff's number.
const callStaff = (phone?: string) => {
  const number = String(phone ?? '').trim();

  if (!number) {
    showToast('error', 'Staff contact number is not available', '');
    return;
  }

  Linking.openURL(`tel:${number}`).catch(() => {
    showToast('error', 'Unable to place the call', '');
  });
};

type Coordinate = {
  latitude: number;
  longitude: number;
};

const DEFAULT_COORDINATE: Coordinate = {
  latitude: 25.2048,
  longitude: 55.2708,
};

// A map region that fits all the given points (staff + destination) with padding.
const getTrackingRegion = (points: Coordinate[]) => {
  if (points.length === 0) {
    return { ...DEFAULT_COORDINATE, latitudeDelta: 0.02, longitudeDelta: 0.02 };
  }

  const latitudes = points.map(point => point.latitude);
  const longitudes = points.map(point => point.longitude);
  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max((maxLat - minLat) * 1.8, 0.01),
    longitudeDelta: Math.max((maxLng - minLng) * 1.8, 0.01),
  };
};

const AssignedStaffRow = ({ name }: { name: string }) => (
  <View style={styles.assignedStaffCell}>
    <ProfileIcon width={14} height={14} />
    <AppText weight="regular" size={12} style={styles.assignedStaffText}>
      {name}
    </AppText>
  </View>
);

const StaffOnTheWayCard = ({
  item,
  currentLocation,
  liveStaffCoordinate,
}: {
  item: BookingCard;
  currentLocation: Coordinate | null;
  liveStaffCoordinate?: Coordinate | null;
}) => {
  const staffs = item.assignedStaffs ?? [];

  const slotLabel = 'Booked slot';
  const mapProvider = Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined;
  // Van/staff position: prefer the live socket coordinate, then the API value,
  // then the device location. The destination (customer address) drives the
  // polyline + destination marker only when available.
  const staffCoordinate =
    liveStaffCoordinate ??
    item.staffCoordinate ??
    currentLocation ??
    DEFAULT_COORDINATE;
  const destinationCoordinate = item.customerCoordinate ?? null;
  const mapRegion = getTrackingRegion(
    destinationCoordinate
      ? [staffCoordinate, destinationCoordinate]
      : [staffCoordinate],
  );

  // Fetch the actual road route (Google Routes API) so the polyline follows the
  // roads instead of drawing a straight line. Falls back to a straight line if
  // the route can't be fetched.
  const [routeCoordinates, setRouteCoordinates] = React.useState<Coordinate[]>(
    [],
  );

  const staffLat = staffCoordinate.latitude;
  const staffLng = staffCoordinate.longitude;
  const destLat = destinationCoordinate?.latitude;
  const destLng = destinationCoordinate?.longitude;

  React.useEffect(() => {
    let active = true;

    console.log('ROUTES_FETCH_START ===>', {
      staff: { latitude: staffLat, longitude: staffLng },
      dest: { latitude: destLat, longitude: destLng },
    });

    if (destLat === undefined || destLng === undefined) {
      console.log('ROUTES_FETCH_SKIPPED ===> missing destination coordinate');
      setRouteCoordinates([]);
      return;
    }

    fetchRoutesApiDetails(
      { latitude: staffLat, longitude: staffLng },
      { latitude: destLat, longitude: destLng },
    )
      .then(result => {
        console.log(
          'ROUTES_FETCH_RESULT ===>',
          result?.routeCoordinates?.length,
        );
        if (active) {
          setRouteCoordinates(result?.routeCoordinates ?? []);
        }
      })
      .catch(error => {
        console.log('ROUTES_FETCH_CATCH ===>', error?.message ?? error);
        if (active) {
          setRouteCoordinates([]);
        }
      });

    return () => {
      active = false;
    };
  }, [staffLat, staffLng, destLat, destLng]);

  // Road path when available, otherwise a straight line between the two points.
  const polylineCoordinates =
    routeCoordinates.length > 1
      ? routeCoordinates
      : destinationCoordinate
      ? [staffCoordinate, destinationCoordinate]
      : [];

  return (
    <View style={styles.staffTrackingWrap}>
      <View style={styles.staffTrackingBody}>
        <View style={styles.staffTrackingLeftColumn}>
          <View style={styles.staffTrackingHeader}>
            <View style={styles.staffTrackingTitleRow}>
              <DotLocationIcon width={11} height={11} />
              <AppText
                weight="semibold"
                size={14}
                style={styles.staffTrackingTitle}
              >
                Staff On the way
              </AppText>
              <RedVanIcon style={styles.vanIcon} width={26} height={16} />
            </View>
          </View>

          <View style={styles.assignedStaffPanel}>
            <View style={styles.assignedStaffHeader}>
              <AppText
                weight="regular"
                size={10}
                style={styles.assignedStaffHeaderText}
              >
                Assigned staffs
              </AppText>
              <Pressable
                style={styles.callButton}
                hitSlop={8}
                onPress={() => callStaff(item.staffPhone)}
              >
                <AppText
                  weight="regular"
                  size={10}
                  style={styles.callButtonText}
                >
                  Call
                </AppText>
                <CallGreenIcon width={14} height={14} />
              </Pressable>
            </View>

            <View style={styles.assignedStaffDivider} />

            <View style={styles.assignedStaffList}>
              {staffs.length > 0 ? (
                staffs.map(name => <AssignedStaffRow key={name} name={name} />)
              ) : (
                <AppText weight="regular" size={12} style={styles.noStaffText}>
                  No staff assigned yet
                </AppText>
              )}
            </View>
          </View>
        </View>

        <View style={styles.mapPreview}>
          <MapView
            provider={mapProvider}
            style={styles.mapView}
            region={mapRegion}
            showsCompass={false}
            showsBuildings={true}
            showsIndoorLevelPicker={false}
            showsUserLocation={false}
            showsMyLocationButton={false}
            toolbarEnabled={false}
            pointerEvents="none"
          >
            {polylineCoordinates.length > 1 ? (
              <Polyline
                coordinates={polylineCoordinates}
                strokeColor={COLORS.primary}
                strokeWidth={3}
              />
            ) : null}
            <Marker
              coordinate={staffCoordinate}
              anchor={{ x: 0.5, y: 0.5 }}
              tracksViewChanges={false}
              title="Staff location"
            >
              <RedVanIcon width={26} height={16} />
            </Marker>
            {destinationCoordinate ? (
              <Marker
                coordinate={destinationCoordinate}
                anchor={{ x: 0.5, y: 0.5 }}
                tracksViewChanges={false}
                title="Destination"
              >
                <DotLocationIcon width={18} height={18} />
              </Marker>
            ) : null}
          </MapView>
          <View style={styles.mapExpandButton}>
            <MaximizeMapIcon width={14} height={14} />
          </View>
        </View>
      </View>
      <View style={styles.cardTopStrip}>
        <AppText
          weight="regular"
          size={11}
          color={COLORS.textBlack}
          style={styles.slotLabel}
        >
          {slotLabel}
        </AppText>
        <AppText
          weight="semibold"
          size={12}
          color={COLORS.liteBlack}
          style={styles.slotTiming}
        >
          {item.slotTiming}
        </AppText>
      </View>
    </View>
  );
};

const BOOKING_PAGE_SIZE = 10;

const Booking = () => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const isFocused = useIsFocused();
  const isFocusedRef = React.useRef(isFocused);
  const [activeTab, setActiveTab] = React.useState<BookingStatus>('upcoming');
  const activeTabRef = React.useRef<BookingStatus>('upcoming');
  const [activeType, setActiveType] = React.useState<BookingType>('package');
  const activeTypeRef = React.useRef<BookingType>('package');
  const isQuotationTab = activeType === 'quotation';

  // The tab is a server-side filter, so the list is whatever the API returned
  // for the tab that was last requested.
  const {
    quotes: tabQuotes,
    inProgressQuotes,
    isLoading: isLoadingQuotations,
    isLoadingMore: isLoadingMoreQuotations,
    fetchQuotations,
    loadMore: loadMoreQuotations,
  } = useQuotationBookings();

  // An in-progress quotation is shown above the tabs on every tab, so it is
  // dropped from the tab list itself rather than appearing twice.
  const visibleQuotes = React.useMemo(() => {
    const featured = new Set(inProgressQuotes.map(quote => quote.id));

    return tabQuotes.filter(quote => !featured.has(quote.id));
  }, [tabQuotes, inProgressQuotes]);

  const handleQuotePress = React.useCallback(
    (quote: QuoteListItem) =>
      // `id` is the bookingReferenceId the list mapped from the API, which is
      // what the quotation detail endpoint takes.
      navigation.navigate('bookingDetails', {
        bookingReferenceId: quote.id,
        orderId: quote.quoteNumber,
      }),
    [navigation],
  );

  // Covers arriving on the Quotations tab and every status change while there.
  React.useEffect(() => {
    if (isQuotationTab) {
      fetchQuotations(activeTab);
    }
  }, [isQuotationTab, activeTab, fetchQuotations]);

  // Kept for the focus effect below, which reads the current tab/type at the
  // moment focus is regained rather than depending on them directly — a ref
  // means refocusing refetches without also refetching on every tab switch,
  // which the effect above already owns.
  React.useEffect(() => {
    activeTypeRef.current = activeType;
  }, [activeType]);
  const [currentLocation, setCurrentLocation] =
    React.useState<Coordinate | null>(null);
  const { bookingsByStatus, pagesByStatus } = useAppSelector(
    state => state.booking,
  );
  const userId = useAppSelector(state => state.common.userDetails?.id);

  React.useEffect(() => {
    isFocusedRef.current = isFocused;
  }, [isFocused]);
  const activePageState = pagesByStatus[activeTab];

  // The API returns an `inProgress` array in EVERY tab response, so it is read
  // fresh from the latest response (not persisted in redux) and shown above the
  // tabs on all three tabs.
  const [inProgressBookings, setInProgressBookings] = React.useState<
    BookingCard[]
  >([]);

  // Live staff coordinates pushed by the socket, keyed by bookingId, so each
  // in-progress card's map marker moves in real time.
  const [liveStaffCoords, setLiveStaffCoords] = React.useState<
    Record<string, Coordinate>
  >({});

  // Stable identity of the slot topics to subscribe to — re-subscribe only when
  // the set of in-progress bookings/slots actually changes, not on every refetch.
  const slotTopicsKey = React.useMemo(
    () =>
      inProgressBookings
        .map(booking => `${booking.bookingId}:${booking.slotId ?? ''}`)
        .join(','),
    [inProgressBookings],
  );
  const inProgressBookingsRef = React.useRef(inProgressBookings);
  inProgressBookingsRef.current = inProgressBookings;

  const featuredInProgressBookings = inProgressBookings;

  const inProgressIds = React.useMemo(
    () => new Set(inProgressBookings.map(item => item.id)),
    [inProgressBookings],
  );

  const visibleBookings = React.useMemo(
    () =>
      (bookingsByStatus[activeTab] ?? []).filter(
        item => !inProgressIds.has(item.id),
      ),
    [activeTab, bookingsByStatus, inProgressIds],
  );

  const fetchBookings = React.useCallback(
    (status: BookingStatus) => {
      dispatch(
        getBookingsRequest({
          limit: BOOKING_PAGE_SIZE,
          page: 0,
          status,
          callBack: (response: any) => {
            // `inProgress` is present in every tab response; map it the same way
            // as the tab list and keep only the latest (no redux persistence).
            const rawInProgress =
              response?.data?.inProgress ?? response?.inProgress ?? [];
            const rawBookings =
              response?.data?.bookings ?? response?.bookings ?? [];
            console.log('BOOKINGS_API_RESPONSE ===>', {
              tab: status,
              bookings: rawBookings,
              inProgress: rawInProgress,
              response,
            });
            setInProgressBookings(
              (Array.isArray(rawInProgress) ? rawInProgress : []).map(
                (item: any, index: number) =>
                  mapBookingItem(item, 'upcoming', index),
              ),
            );
          },
        }),
      );
    },
    [dispatch],
  );

  useFocusEffect(
    React.useCallback(() => {
      fetchBookings(activeTabRef.current);

      // The effect above only refetches quotations on a tab/status change —
      // it never fires just from regaining focus, so returning to this
      // screen while already on the Quotations tab left the list stale.
      if (activeTypeRef.current === 'quotation') {
        fetchQuotations(activeTabRef.current);
      }
    }, [fetchBookings, fetchQuotations]),
  );

  React.useEffect(() => {
    if (!userId) {
      console.log('BOOKING_LIST_SOCKET_SKIPPED ===> no userId yet');
      return;
    }

    let subscription: ReturnType<typeof subscribeToUserBookings>;

    const attachSubscription = () => {
      subscription?.unsubscribe();
      subscription = subscribeToUserBookings(userId, data => {
        console.log('BOOKING_LIST_SOCKET_MESSAGE ===>', {
          userId,
          data,
          isFocused: isFocusedRef.current,
        });

        if (!isFocusedRef.current) {
          console.log(
            'BOOKING_LIST_SOCKET_SKIPPED ===> screen not focused, will refresh on next focus',
          );
          return;
        }

        console.log('BOOKING_LIST_SOCKET_REFRESH ===>', activeTabRef.current);
        fetchBookings(activeTabRef.current);
      });

      if (subscription) {
        console.log('BOOKING_LIST_SOCKET_SUBSCRIBED ===>', {
          userId,
          destination: `/topic/users/${userId}/bookings`,
        });
      }
    };

    const client = connectBookingSocket({
      onConnected: () => {
        console.log('BOOKING_LIST_SOCKET_CONNECTED ===>', { userId });
        attachSubscription();
      },
      onError: error => {
        console.log('BOOKING_LIST_SOCKET_ERROR ===>', error);
      },
    });

    if (client.connected) {
      attachSubscription();
    }

    return () => {
      // Only tear down THIS screen's subscription. The STOMP client is a
      // shared module-level singleton (see components/sockets) — bookingDetails
      // can be using the same connection at the same time, so calling
      // disconnectBookingSocket() here would kill its socket out from under it.
      subscription?.unsubscribe();
    };
  }, [fetchBookings, userId]);

  // Subscribe to each in-progress booking's slot topic (same as bookingDetails)
  // so the staff's live lat/long moves the map marker instantly. Keyed by
  // bookingId so each card updates independently.
  React.useEffect(() => {
    const slotSubscriptions: Array<ReturnType<typeof subscribeToBookingSlot>> =
      [];

    const attachSlotSubscriptions = () => {
      slotSubscriptions.forEach(sub => sub?.unsubscribe());
      slotSubscriptions.length = 0;

      inProgressBookingsRef.current.forEach(booking => {
        const { bookingId, slotId } = booking;
        if (!bookingId || slotId === null || slotId === undefined) {
          return;
        }

        const subscription = subscribeToBookingSlot(
          bookingId,
          slotId,
          (data: any) => {
            if (!isFocusedRef.current) {
              return;
            }

            const latitude = Number(data?.latitude ?? data?.staffLatitude);
            const longitude = Number(data?.longitude ?? data?.staffLongitude);

            if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
              setLiveStaffCoords(prev => ({
                ...prev,
                [bookingId]: { latitude, longitude },
              }));
            }

            // Refresh the list so status/staff data stays in sync too.
            fetchBookings(activeTabRef.current);
          },
        );

        if (subscription) {
          slotSubscriptions.push(subscription);
        }
      });
    };

    const client = connectBookingSocket({
      onConnected: attachSlotSubscriptions,
      onError: error =>
        console.log('BOOKING_LIST_SLOT_SOCKET_ERROR ===>', error),
    });

    if (client.connected) {
      attachSlotSubscriptions();
    }

    return () => {
      slotSubscriptions.forEach(sub => sub?.unsubscribe());
    };
  }, [slotTopicsKey, fetchBookings]);

  React.useEffect(() => {
    let isMounted = true;

    fetchLocation()
      .then(location => {
        if (!isMounted) {
          return;
        }

        const fetchedLocation = location as Partial<Coordinate> | null;

        if (
          fetchedLocation &&
          typeof fetchedLocation.latitude === 'number' &&
          typeof fetchedLocation.longitude === 'number'
        ) {
          setCurrentLocation({
            latitude: fetchedLocation.latitude,
            longitude: fetchedLocation.longitude,
          });
          return;
        }

        setCurrentLocation(DEFAULT_COORDINATE);
      })
      .catch(() => {
        if (isMounted) {
          setCurrentLocation(DEFAULT_COORDINATE);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const loadMoreBookings = React.useCallback(() => {
    if (
      activePageState.isLoading ||
      activePageState.isLoadingMore ||
      !activePageState.hasMore
    ) {
      return;
    }

    dispatch(
      getBookingsRequest({
        limit: BOOKING_PAGE_SIZE,
        page: activePageState.page + 1,
        status: activeTab,
      }),
    );
  }, [
    activePageState.hasMore,
    activePageState.isLoading,
    activePageState.isLoadingMore,
    activePageState.page,
    activeTab,
    dispatch,
  ]);

  const renderBookingCard = (item: BookingCard) => {
    return (
      <Pressable
        style={styles.card}
        onPress={() =>
          navigation.navigate('bookingDetails', {
            bookingId: item.bookingId,
            orderId: item.orderNumber,
          })
        }
      >
        {item.status === 'upcoming' &&
        item.isStaffOnTheWay &&
        item.liveTrackingEnabled ? (
          <StaffOnTheWayCard
            item={item}
            currentLocation={currentLocation}
            liveStaffCoordinate={liveStaffCoords[item.bookingId] ?? null}
          />
        ) : (
          <View style={styles.cardTopStrip}>
            <AppText
              weight="regular"
              size={11}
              color={COLORS.textBlack}
              style={styles.slotLabel}
            >
              {item.slotLabel}
            </AppText>
            <AppText
              weight="semibold"
              size={12}
              color={COLORS.liteBlack}
              style={styles.slotTiming}
            >
              {item.slotTiming}
            </AppText>
          </View>
        )}
        <View style={styles.cardDivider}>
          <View style={styles.orderRow}>
            <AppText
              weight="regular"
              size={12}
              color={COLORS.darkGrey}
              style={styles.orderNumber}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.orderNumber}
            </AppText>
            <AppText
              weight="semibold"
              size={12}
              color={COLORS.liteBlack}
              style={styles.price}
            >
              {item.price}
            </AppText>
          </View>

          <View style={styles.servicesList}>
            {item.services.map((service, index) => (
              <View key={`${service.name}-${index}`} style={styles.serviceRow}>
                <View style={styles.bullet} />
                <AppText
                  weight="medium"
                  size={13}
                  style={styles.serviceText}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {truncateText(service.name, 30)}
                </AppText>
                <StatusChip status={service.displayStatus} />
              </View>
            ))}
          </View>
        </View>

        <View style={styles.summaryRow}>
          {/* <View style={styles.tagsRow}> */}
          <View style={styles.tag}>
            <AppText
              weight="regular"
              size={12}
              color={COLORS.primary}
              style={styles.tagText}
            >
              {item.packageCount}
            </AppText>
          </View>
          <View style={styles.tag}>
            <AppText
              weight="regular"
              size={12}
              color={COLORS.primary}
              style={styles.tagText}
            >
              {item.serviceCount}
            </AppText>
          </View>
          {/* </View> */}
        </View>
      </Pressable>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <AppText weight="medium" size={18} style={styles.emptyTitle}>
        {isQuotationTab ? 'No quotations yet' : 'No bookings yet'}
      </AppText>
    </View>
  );

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.screenContent}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={({ nativeEvent }) => {
          const paddingToBottom = 24;
          const isNearBottom =
            nativeEvent.layoutMeasurement.height +
              nativeEvent.contentOffset.y >=
            nativeEvent.contentSize.height - paddingToBottom;

          if (!isNearBottom) {
            return;
          }

          if (isQuotationTab) {
            loadMoreQuotations();
            return;
          }

          loadMoreBookings();
        }}
      >
        <View style={styles.header}>
          <AppText
            weight="medium"
            size={18}
            style={styles.title}
            color={COLORS.titleColor}
          >
            My Bookings
          </AppText>
        </View>

        <View style={styles.typeTabsRow}>
          {BOOKING_TYPE_TABS.map(tab => {
            const isActive = tab.key === activeType;

            return (
              <Pressable
                key={tab.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                onPress={() => setActiveType(tab.key)}
                style={[styles.typeTab, isActive && styles.typeTabActive]}
              >
                <AppText
                  style={[
                    styles.typeTabText,
                    isActive && styles.typeTabTextActive,
                  ]}
                >
                  {tab.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        {!isQuotationTab && featuredInProgressBookings.length > 0 ? (
          <View style={styles.ongoingBookingsSection}>
            {featuredInProgressBookings.map(item => (
              <React.Fragment key={item.id}>
                {renderBookingCard(item)}
              </React.Fragment>
            ))}
          </View>
        ) : null}

        {/* The same "happening now" strip for quotations, sent on every tab. */}
        {isQuotationTab && inProgressQuotes.length > 0 ? (
          <View style={styles.ongoingBookingsSection}>
            {inProgressQuotes.map(quote => (
              <View key={quote.id} style={styles.quoteCardWrap}>
                <QuotationBookingCard
                  quote={quote}
                  onPress={() => handleQuotePress(quote)}
                />
              </View>
            ))}
          </View>
        ) : null}

        <View style={styles.toggleWrap}>
          {BOOKING_TABS.map(tab => {
            const isActive = tab.key === activeTab;

            return (
              <Pressable
                key={tab.key}
                onPress={() => {
                  activeTabRef.current = tab.key;
                  setActiveTab(tab.key);

                  // Only the package tab fetches from here; the quotations
                  // tab has its own effect on `activeTab`, which also
                  // refreshes the in-progress strip.
                  if (!isQuotationTab) {
                    fetchBookings(tab.key);
                  }
                }}
                style={({ pressed }) => [
                  styles.toggleButton,
                  isActive && styles.toggleButtonActive,
                  pressed && styles.toggleButtonPressed,
                ]}
              >
                <AppText
                  weight="regular"
                  size={13}
                  style={[
                    styles.toggleText,
                    isActive && styles.toggleTextActive,
                  ]}
                >
                  {tab.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.listContent}>
          {isQuotationTab ? (
            isLoadingQuotations ? (
              <View style={styles.loadingState}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <AppText weight="regular" size={12} style={styles.loadingText}>
                  Loading quotations...
                </AppText>
              </View>
            ) : visibleQuotes.length > 0 ? (
              visibleQuotes.map(quote => (
                <View key={quote.id} style={styles.quoteCardWrap}>
                  <QuotationBookingCard
                    quote={quote}
                    onPress={() => handleQuotePress(quote)}
                  />
                </View>
              ))
            ) : (
              renderEmptyState()
            )
          ) : activePageState.isLoading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator size="small" color={COLORS.primary} />
              <AppText weight="regular" size={12} style={styles.loadingText}>
                Loading bookings...
              </AppText>
            </View>
          ) : visibleBookings.length > 0 ? (
            visibleBookings.map(item => (
              <React.Fragment key={item.id}>
                {renderBookingCard(item)}
              </React.Fragment>
            ))
          ) : (
            renderEmptyState()
          )}
          {(
            isQuotationTab
              ? isLoadingMoreQuotations
              : activePageState.isLoadingMore
          ) ? (
            <View style={styles.footerLoading}>
              <ActivityIndicator size="small" color={COLORS.primary} />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Booking;
