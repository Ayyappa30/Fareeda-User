import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

import { AppText, QuoteCard } from '../../components';
import { NavigationProp } from '../../routes';
import { COLORS } from '../../themes';
import {
  addCircleIcon as AddCircleIcon,
  addWhiteIcon as AddWhiteIcon,
  appBackIcon as AppBackIcon,
  file as EmptyQuotesIcon,
} from '../../assets/svg';
import { useQuotations } from './useQuotations';
import { styles } from './styles';

const Quotes = () => {
  const navigation = useNavigation<NavigationProp>();
  const {
    quotes,
    isLoading,
    isLoadingMore,
    refetch,
    loadMore,
    markQuoteReadLocally,
  } = useQuotations();
  const hasQuotes = quotes.length > 0;

  // `onEndReachedThreshold` is a fraction of the viewport height, so for a
  // short list (a handful of cards) almost any scroll — even a tiny
  // one — lands inside that zone and fires again as soon as the next page
  // is appended. Do the distance-from-bottom check ourselves with a fixed
  // pixel margin, and only once the user has actually scrolled down.
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } =
      event.nativeEvent;

    if (contentOffset.y <= 0) {
      return;
    }

    const distanceFromEnd =
      contentSize.height - contentOffset.y - layoutMeasurement.height;

    if (distanceFromEnd < 60) {
      loadMore();
    }
  };

  // Refresh when returning from Create Quote, so a new request appears.
  useFocusEffect(
    React.useCallback(() => {
      refetch();
    }, [refetch]),
  );

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <Pressable
            hitSlop={10}
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <AppBackIcon width={44} height={44} />
          </Pressable>
          <AppText weight="medium" size={18} style={styles.title}>
            Quotes
          </AppText>
          {hasQuotes ? (
            <Pressable
              hitSlop={10}
              style={styles.addButton}
              onPress={() =>
                navigation.navigate('createQuote', { preselectService: false })
              }
            >
              <AddWhiteIcon width={16} height={16} />
            </Pressable>
          ) : (
            <View style={styles.headerSpacer} />
          )}
        </View>

        {isLoading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        ) : hasQuotes ? (
          <FlatList
            data={quotes}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <QuoteCard
                quote={item}
                onPress={() => {
                  markQuoteReadLocally(item.id);
                  navigation.navigate('quoteChat', { quote: item });
                }}
              />
            )}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            ListFooterComponent={
              isLoadingMore ? (
                <View style={styles.loadingMoreFooter}>
                  <ActivityIndicator size="small" color={COLORS.primary} />
                </View>
              ) : null
            }
          />
        ) : (
          <View style={styles.emptyContent}>
            <EmptyQuotesIcon width={120} height={120} />
            <View style={styles.emptyTextBlock}>
              <AppText
                weight="medium"
                size={14}
                color={COLORS.textBlack}
                style={styles.emptyText}
              >
                It looks like you haven't requested any custom quotes.
              </AppText>
              <Pressable
                style={styles.createButton}
                onPress={() =>
                  navigation.navigate('createQuote', {
                    preselectService: false,
                  })
                }
              >
                <AppText
                  weight="regular"
                  size={12}
                  color={COLORS.white}
                  style={styles.createButtonText}
                >
                  Create Quote
                </AppText>
                <AddCircleIcon width={16} height={16} />
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default Quotes;
