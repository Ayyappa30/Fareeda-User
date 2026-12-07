import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Keyboard,
  KeyboardEvent,
  LayoutAnimation,
  Linking,
  Platform,
  Pressable,
  TextInput,
  UIManager,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';

import {
  AppText,
  ChatDayDivider,
  ChatSystemNotice,
  QuotationInvoiceCard,
  ReceiverMessage,
  RequestedQuotationSheet,
  SelectSlotSheet,
  SenderMessage,
  SiteVisitCard,
} from '../../components';
import { SUPPORT_CONTACT } from '../../components/contactSupportModal';
import { showToast } from '../../components/toastMessage';
import { NavigationProp, RootStackParamList } from '../../routes';
import { COLORS } from '../../themes';
import {
  appBackIcon as AppBackIcon,
  arrowDown as ArrowDownIcon,
  noteIcon as NoteIcon,
  sendIcon as SendIcon,
} from '../../assets/svg';
import chatBackgroundPattern from '../../assets/chat-background-pattern.png';
import { setActiveQuoteChat } from '../../utility/activeScreenTracker';
import {
  useQuoteChat,
  type ChatInvoice,
  type QuoteChatMessage,
} from './useQuoteChat';
import {
  buildSlotDateOptions,
  buildSlotTimeOptions,
  chatDayLabel,
  chatTimeLabel,
  isDirectInvoicePayment,
  isSameChatDay,
  systemNoticeText,
  toInvoiceCardProps,
  toSiteVisitCardProps,
  toSlotServiceItems,
  invoiceTotalHours,
} from './chatCardMappers';
import { useInvoiceActions } from './useInvoiceActions';
import { useSiteVisitActions } from './useSiteVisitActions';
import { useQuoteDetail } from './useQuoteDetail';
import { styles } from './styles';

// Older messages are requested slightly before the top edge is reached, so the
// next page is usually in place by the time the user gets there.
const LOAD_OLDER_OFFSET = 80;

// Within this much of the end still counts as "at the bottom", so a few pixels
// of overscroll or a part-height last row does not suppress auto-follow.
const AT_BOTTOM_THRESHOLD = 60;

const KEYBOARD_SHOW_EVENT =
  Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
const KEYBOARD_HIDE_EVENT =
  Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const QuoteChat = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'quoteChat'>>();
  const { quote } = route.params;
  const insets = useSafeAreaInsets();

  // So a CHAT_MESSAGE/QUOTE_MESSAGE/QUOTE_UPDATED push for THIS quote is
  // suppressed while its thread is open (the socket already delivers it).
  useFocusEffect(
    useCallback(() => {
      setActiveQuoteChat(quote.id);
      return () => setActiveQuoteChat(null);
    }, [quote.id]),
  );

  const {
    messages,
    isLoading: isChatLoading,
    isLoadingMore: isChatLoadingMore,
    hasMore: hasOlderMessages,
    bookingCancelled,
    loadOlder,
    sendMessage,
    refetch: refetchChat,
    patchSiteVisit,
  } = useQuoteChat(quote.id);
  // Confirming or paying writes a SYSTEM message, so the thread is refetched.
  const { confirmFreeVisit, payForVisit } = useSiteVisitActions(
    quote.id,
    refetchChat,
    patchSiteVisit,
  );
  const { confirmSlotsAndPay, payInvoice } = useInvoiceActions(
    quote.id,
    refetchChat,
  );
  const [draft, setDraft] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isQuoteSheetVisible, setIsQuoteSheetVisible] = useState(false);
  const [isSlotSheetVisible, setIsSlotSheetVisible] = useState(false);
  // The invoice whose card opened the slot sheet; it supplies the sheet's
  // service rows as well as the id the slots/pay calls need.
  const [activeInvoice, setActiveInvoice] = useState<ChatInvoice | null>(null);
  // Bookable dates and times are generated: the invoice carries no availability.
  const slotDates = useMemo(() => buildSlotDateOptions(), []);
  const slotTimes = useMemo(() => buildSlotTimeOptions(), []);
  const {
    items: quoteDetailItems,
    isLoading: isQuoteDetailLoading,
    fetchDetail: fetchQuoteDetail,
  } = useQuoteDetail();
  const listRef = useRef<FlatList<QuoteChatMessage>>(null);
  const hasOpenedOnLatestRef = useRef(false);
  // Tracks the newest message so an arrival can be told apart from older pages
  // being prepended, which must not move the view.
  const lastMessageIdRef = useRef<string | null>(null);
  // A ref, not state: the arrival effect reads it without needing to re-run.
  const isAtBottomRef = useRef(true);
  const [unreadCount, setUnreadCount] = useState(0);
  // Measured rather than assumed: the composer grows with a multi-line draft,
  // and the button must never end up behind it.
  const [composerHeight, setComposerHeight] = useState(0);

  const scrollToLatest = useCallback(() => {
    setUnreadCount(0);
    isAtBottomRef.current = true;
    listRef.current?.scrollToEnd({ animated: true });
  }, []);

  useEffect(() => {
    if (isChatLoading) {
      return;
    }

    const last = messages[messages.length - 1];
    const lastId = last?.id ?? null;

    // Unchanged tail means nothing new arrived — older pages only prepend.
    if (!lastId || lastId === lastMessageIdRef.current) {
      return;
    }

    const isFirstLoad = !hasOpenedOnLatestRef.current;

    lastMessageIdRef.current = lastId;
    hasOpenedOnLatestRef.current = true;

    // Reading further back is not interrupted; the message is announced by the
    // pill instead. Opening the thread and sending are always followed down.
    if (!isFirstLoad && !isAtBottomRef.current && last?.sender !== 'user') {
      setUnreadCount(current => current + 1);
      return;
    }

    requestAnimationFrame(() => {
      // Opening jumps silently; a message arriving afterwards animates down.
      listRef.current?.scrollToEnd({ animated: !isFirstLoad });
    });
  }, [isChatLoading, messages]);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      KEYBOARD_SHOW_EVENT,
      (event: KeyboardEvent) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setKeyboardHeight(event.endCoordinates.height);
      },
    );
    const hideSub = Keyboard.addListener(KEYBOARD_HIDE_EVENT, () => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleSend = async () => {
    const text = draft.trim();

    if (!text) {
      return;
    }

    // Cleared up front so the input feels instant; restored if the send fails.
    setDraft('');

    const isSent = await sendMessage(text);

    if (!isSent) {
      setDraft(text);
    }
  };

  const handleViewQuoteDetails = () => {
    setIsQuoteSheetVisible(true);
    fetchQuoteDetail(quote.id);
  };

  const handlePressCall = () => {
    Linking.openURL(`tel:${SUPPORT_CONTACT.tollFreeDial}`).catch(() => {
      showToast('error', 'Unable to open the dialer', '');
    });
  };

  const renderChatItem = (item: QuoteChatMessage) => {
    // Template messages carry their whole card in the payload.
    if (item.messageType === 'SITE_VISIT' && item.siteVisit) {
      const visit = item.siteVisit;
      const action = visit.availableAction;

      return (
        <SiteVisitCard
          {...toSiteVisitCardProps(visit)}
          onPressCta={
            action === 'PAY_AND_CONFIRM'
              ? () => payForVisit(visit.id)
              : action === 'CONFIRM_SLOT'
              ? () => confirmFreeVisit(visit.id)
              : undefined
          }
        />
      );
    }

    if (item.messageType === 'INVOICE' && item.invoice) {
      const invoice = item.invoice;

      return (
        <QuotationInvoiceCard
          {...toInvoiceCardProps(invoice, item.createdAt)}
          callNumber={SUPPORT_CONTACT.tollFreeDisplay}
          onPressCall={handlePressCall}
          // Superseded versions are read-only. `PAY` skips the slot sheet —
          // the schedule is already settled — and goes straight to Stripe;
          // anything else still needs slots chosen before paying.
          onPressCta={
            !invoice.canPay
              ? undefined
              : isDirectInvoicePayment(invoice)
              ? () => payInvoice(invoice.id)
              : () => {
                  setActiveInvoice(invoice);
                  setIsSlotSheetVisible(true);
                }
          }
        />
      );
    }

    // Events belong to neither side, so they read as a centred notice. An
    // invoice edit is one of these — its own timestamp (an admin action's
    // record, read independently of the day divider above it) uses the same
    // createdAt the API already sends, not a value made up on the client.
    if (item.sender === 'system') {
      return (
        <ChatSystemNotice
          text={systemNoticeText(item.text)}
          time={`${chatDayLabel(item.createdAt)}, ${chatTimeLabel(
            item.createdAt,
          )}`}
        />
      );
    }

    return item.sender === 'user' ? (
      <SenderMessage text={item.text} time={chatTimeLabel(item.createdAt)} />
    ) : (
      <ReceiverMessage text={item.text} time={chatTimeLabel(item.createdAt)} />
    );
  };
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          hitSlop={10}
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <AppBackIcon width={44} height={44} />
        </Pressable>

        <View style={styles.headerInfo}>
          <View style={styles.headerTopRow}>
            <AppText
              weight="medium"
              size={14}
              color={COLORS.liteBlack}
              style={styles.quoteNumber}
            >
              {quote.quoteNumber}
            </AppText>
            <View style={styles.statusChip}>
              <AppText
                weight="regular"
                size={10}
                color={COLORS.liteBlack}
                style={styles.statusChipText}
              >
                {quote.status}
              </AppText>
            </View>
          </View>
          <View style={styles.headerMetaItem}>
            <AppText
              weight="regular"
              size={12}
              color={COLORS.textBlack}
              style={styles.headerMetaText}
            >
              {quote.service}
            </AppText>
          </View>
        </View>

        <Pressable
          hitSlop={10}
          style={styles.noteButton}
          onPress={handleViewQuoteDetails}
        >
          <NoteIcon width={16} height={16} />
        </Pressable>
      </View>

      <View style={styles.chatBody}>
        <Image
          source={chatBackgroundPattern}
          resizeMode="repeat"
          style={styles.chatBackgroundPattern}
        />
        {isChatLoading ? (
          <View style={styles.chatLoading}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        ) : null}
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={({ item, index }) => {
            const previous = messages[index - 1];
            // The first message of each day carries the separator above it.
            const startsNewDay =
              !previous || !isSameChatDay(previous.createdAt, item.createdAt);

            return (
              <>
                {startsNewDay ? (
                  <ChatDayDivider label={chatDayLabel(item.createdAt)} />
                ) : null}
                {renderChatItem(item)}
              </>
            );
          }}
          onScroll={({ nativeEvent }) => {
            // The thread reads oldest-first, so the top edge is the older end.
            if (
              nativeEvent.contentOffset.y <= LOAD_OLDER_OFFSET &&
              hasOlderMessages
            ) {
              loadOlder();
            }

            const distanceFromBottom =
              nativeEvent.contentSize.height -
              nativeEvent.contentOffset.y -
              nativeEvent.layoutMeasurement.height;
            const isAtBottom = distanceFromBottom <= AT_BOTTOM_THRESHOLD;

            isAtBottomRef.current = isAtBottom;

            // Scrolling back down counts as having read them.
            if (isAtBottom) {
              setUnreadCount(0);
            }
          }}
          scrollEventThrottle={16}
          // An older page prepends, so anchoring on the first visible item keeps
          // the message being read in place instead of pushing it down-screen.
          maintainVisibleContentPosition={{ minIndexForVisible: 1 }}
          // The spinner sits at the top because that is the end being extended.
          ListHeaderComponent={
            isChatLoadingMore ? (
              <View style={styles.chatLoading}>
                <ActivityIndicator size="small" color={COLORS.primary} />
              </View>
            ) : null
          }
          style={styles.messageList}
          contentContainerStyle={styles.chatContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />

        {unreadCount > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${unreadCount} new messages, jump to the newest`}
            onPress={scrollToLatest}
            // Sits clear of the composer's measured height, so a grown
            // multi-line input pushes it up rather than covering it.
            style={[
              styles.jumpToLatestButton,
              { bottom: keyboardHeight + composerHeight + 12 },
            ]}
          >
            <ArrowDownIcon width={18} height={18} />
            <View style={styles.jumpToLatestBadge}>
              <AppText
                weight="medium"
                size={9}
                color={COLORS.white}
                style={styles.jumpToLatestBadgeText}
              >
                {unreadCount > 99 ? '99+' : String(unreadCount)}
              </AppText>
            </View>
          </Pressable>
        ) : null}

        {bookingCancelled ? (
          <View
            onLayout={event =>
              setComposerHeight(event.nativeEvent.layout.height)
            }
            style={[styles.disabledComposer, { paddingBottom: 14 + insets.bottom }]}
          >
            <AppText
              weight="regular"
              size={12}
              style={styles.disabledComposerText}
            >
              This booking has been cancelled — you can no longer send
              messages here.
            </AppText>
          </View>
        ) : (
          <View
            onLayout={event =>
              setComposerHeight(event.nativeEvent.layout.height)
            }
            style={[
              styles.composer,
              {
                marginBottom: keyboardHeight,
                paddingBottom:
                  keyboardHeight > 0 ? 14 + insets.bottom : 14 + insets.bottom,
              },
            ]}
          >
            <View style={styles.composerInputWrap}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="Click to start type...."
                placeholderTextColor={COLORS.subTitle}
                style={styles.composerInput}
                multiline
                onSubmitEditing={handleSend}
              />
            </View>
            <Pressable
              hitSlop={10}
              style={styles.sendButton}
              onPress={handleSend}
            >
              <SendIcon width={16} height={16} />
            </Pressable>
          </View>
        )}
      </View>

      <RequestedQuotationSheet
        visible={isQuoteSheetVisible}
        onClose={() => setIsQuoteSheetVisible(false)}
        onEdit={() => {
          // Dismiss the sheet first so the modal does not stay mounted over
          // the pushed screen.
          setIsQuoteSheetVisible(false);
          navigation.navigate('createQuote', {
            mode: 'edit',
            quoteId: quote.id,
          });
        }}
        items={quoteDetailItems}
        isLoading={isQuoteDetailLoading}
      />

      <SelectSlotSheet
        visible={isSlotSheetVisible}
        onClose={() => setIsSlotSheetVisible(false)}
        categoryTag={`#${quote.service}`}
        services={activeInvoice ? toSlotServiceItems(activeInvoice) : []}
        totalHours={activeInvoice ? invoiceTotalHours(activeInvoice) : 0}
        dates={slotDates}
        times={slotTimes}
        onConfirm={async slots => {
          setIsSlotSheetVisible(false);
          await confirmSlotsAndPay(activeInvoice?.id, slots);
        }}
      />
    </SafeAreaView>
  );
};

export default QuoteChat;
