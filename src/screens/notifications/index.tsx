import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  GestureHandlerRootView,
  Swipeable,
} from 'react-native-gesture-handler';

import { AppText } from '../../components';
import ToggleSwitch from '../../components/switch';
import { showToast } from '../../components/toastMessage';
import { NavigationProp } from '../../routes';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import {
  clearOldNotifications,
  deleteNotification,
  fetchNotificationPreference,
  fetchNotifications,
  updateNotificationPreference,
} from '../../redux/slices/notificationSlice';
import {
  openQuoteChatOrFallback,
  resolveNotificationRoute,
} from '../../utility/pushNotifications';
import navigationServices from '../../routes/navigationServices';
import { NotificationHistoryItem } from '../../types/notifications';
import { COLORS } from '../../themes';
import { appBackIcon } from '../../assets/svg';
import { styles } from './styles';

const AppBackIcon = appBackIcon;

const formatCreatedAt = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const datePart = date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  });
  const timePart = date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });

  return `${datePart} · ${timePart}`;
};

const Notifications: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const { items, enabled, isLoading, isLoadingMore, page, totalPages } =
    useAppSelector(state => state.notification);

  React.useEffect(() => {
    dispatch(fetchNotificationPreference());
    dispatch(fetchNotifications({ page: 0 }));
  }, [dispatch]);

  const handleTogglePreference = () => {
    dispatch(updateNotificationPreference(!enabled));
  };

  const handleNotificationPress = async (item: NotificationHistoryItem) => {
    console.log(
      'NOTIFICATIONS_LIST_ITEM_PRESSED ===>',
      JSON.stringify({ id: item.id, screen: item.screen, params: item.params }),
    );

    if (
      (item.screen === 'QUOTATION_CHAT' ||
        item.screen === 'QUOTATION_REQUEST_DETAIL') &&
      item.params.quoteId
    ) {
      await openQuoteChatOrFallback(item.params.quoteId);
      return;
    }

    const route = resolveNotificationRoute(item.screen, item.params);
    console.log(
      'NOTIFICATIONS_LIST_RESOLVED_ROUTE ===>',
      JSON.stringify(route),
    );
    navigationServices.navigate(route.screen, route.params);
  };

  const handleDeleteItem = async (item: NotificationHistoryItem) => {
    const result = await dispatch(deleteNotification(item.id));
    if (deleteNotification.rejected.match(result)) {
      showToast(
        'error',
        String(result.payload ?? 'Could not delete notification'),
        '',
      );
    }
  };

  const handleClear = async () => {
    await dispatch(clearOldNotifications());
    dispatch(fetchNotifications({ page: 0 }));
  };

  const handleLoadMore = () => {
    if (isLoadingMore || page + 1 >= totalPages) {
      return;
    }
    dispatch(fetchNotifications({ page: page + 1 }));
  };

  const renderItem = ({ item }: { item: NotificationHistoryItem }) => {
    const card = (
      <TouchableOpacity
        style={styles.notificationCard}
        activeOpacity={0.8}
        onPress={() => handleNotificationPress(item)}
      >
        <View style={styles.notificationContent}>
          <AppText weight="medium" size={14} color={COLORS.black1}>
            {item.title}
          </AppText>
          <AppText
            weight="regular"
            size={13}
            color={COLORS.grey}
            style={styles.notificationBody}
          >
            {item.body}
          </AppText>
          <AppText weight="regular" size={11} color={COLORS.grey}>
            {formatCreatedAt(item.createdAt)}
          </AppText>
        </View>
      </TouchableOpacity>
    );

    // Swipe-to-delete only once the 48-hour lock has lifted.
    if (!item.deletable) {
      return card;
    }

    return (
      <Swipeable
        renderRightActions={() => (
          <TouchableOpacity
            style={styles.deleteAction}
            onPress={() => handleDeleteItem(item)}
          >
            <AppText weight="medium" size={13} color={COLORS.white}>
              Delete
            </AppText>
          </TouchableOpacity>
        )}
      >
        {card}
      </Swipeable>
    );
  };

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            activeOpacity={0.8}
            onPress={() => navigation.goBack()}
          >
            <AppBackIcon width={44} height={44} />
          </TouchableOpacity>
          <AppText weight="medium" size={18} style={styles.title}>
            Notifications
          </AppText>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.preferenceRow}>
          <AppText weight="medium" size={14} color={COLORS.black1}>
            Push notifications
          </AppText>
          <ToggleSwitch value={enabled} onPress={handleTogglePreference} />
        </View>

        {items.length > 0 ? (
          <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
            <AppText weight="medium" size={13} color={COLORS.primary}>
              Clear
            </AppText>
          </TouchableOpacity>
        ) : null}

        {isLoading ? (
          <ActivityIndicator
            style={styles.loadingIndicator}
            color={COLORS.primary}
          />
        ) : items.length === 0 ? (
          <View style={styles.emptyState}>
            <AppText
              weight="medium"
              size={16}
              color={COLORS.black1}
              style={styles.emptyTitle}
            >
              No notifications yet
            </AppText>
            <AppText
              weight="regular"
              size={13}
              color={COLORS.grey}
              style={styles.emptyMessage}
            >
              We'll let you know here when there's something new.
            </AppText>
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={item => String(item.id)}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.4}
            ListFooterComponent={
              isLoadingMore ? (
                <ActivityIndicator color={COLORS.primary} />
              ) : null
            }
          />
        )}
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default Notifications;
