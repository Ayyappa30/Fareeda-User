import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageSourcePropType,
  Modal,
  Pressable,
  ScrollView,
  View,
} from 'react-native';

import AppText from '../appText';
import { COLORS } from '../../themes';
import {
  location as LocationIcon,
  paginationArrowLeftIcon as ArrowLeftIcon,
  paginationArrowRightIcon as ArrowRightIcon,
} from '../../assets/svg';
import HomeIcon from '../../assets/serviceDetails/home';
import { styles } from './styles';

export type QuoteDetailField = {
  id: string;
  label: string;
  value: string;
  /** LONG_TEXT answers get the taller box so they are readable. */
  isMultiline?: boolean;
  /**
   * Radio and checkbox answers show their control in the chosen state rather
   * than a text box. Only the picked options are listed — the saved request
   * records what was chosen, not what was offered.
   */
  choice?: {
    type: 'radio' | 'checkbox';
    selected: string[];
  };
  isRequired?: boolean;
};

export type QuoteMediaItem = {
  id: string;
  source: ImageSourcePropType;
};

/**
 * One upload field's images. A form can have several upload fields — including
 * ones inside a branch — and each keeps its own section and its own paging.
 */
export type QuoteMediaGroup = {
  fieldId: string;
  /** The upload field's label, e.g. "Upload Photos". */
  label?: string;
  items: QuoteMediaItem[];
  isRequired?: boolean;
};

/**
 * One row of the sheet's body: a field's label/value, or an upload field's
 * image section. A discriminated union rather than separate lists so the two
 * can render as a single pass, in the form's own field order — text and
 * upload fields interleaved exactly as the form has them, not all fields
 * followed by all uploads.
 */
export type QuoteDetailItem =
  | { type: 'field'; field: QuoteDetailField }
  | { type: 'media'; group: QuoteMediaGroup };

export interface RequestedQuotationSheetProps {
  visible: boolean;
  onClose: () => void;
  onEdit?: () => void;
  address?: {
    label: string;
    addressLine: string;
    phone: string;
  };
  /** Field rows and upload sections, in the form's own field order. */
  items: QuoteDetailItem[];
  isLoading?: boolean;
}

/** A chosen option, drawn as the control it was picked with. */
const ChoiceRow = ({
  label,
  type,
}: {
  label: string;
  type: 'radio' | 'checkbox';
}) => (
  <View style={styles.choiceRow}>
    {type === 'radio' ? (
      <View style={styles.radioOuter}>
        <View style={styles.radioInner} />
      </View>
    ) : (
      <View style={styles.checkboxOn}>
        <AppText style={styles.checkboxTick}>{'✓'}</AppText>
      </View>
    )}
    <AppText
      weight="medium"
      size={12}
      color={COLORS.liteBlack}
      style={styles.choiceLabel}
    >
      {label}
    </AppText>
  </View>
);

const ReadOnlyField = ({
  label,
  value,
  isMultiline,
  choice,
  isRequired = false,
}: QuoteDetailField) => (
  <View style={styles.fieldWrap}>
    <AppText
      weight="regular"
      size={12}
      color={COLORS.grey1}
      style={styles.fieldLabel}
      isRequired={isRequired}
    >
      {label}
    </AppText>
    {choice ? (
      <View style={styles.choiceGroup}>
        {choice.selected.map(option => (
          <ChoiceRow key={option} label={option} type={choice.type} />
        ))}
      </View>
    ) : isMultiline ? (
      // A long note scrolls inside its own box rather than stretching the
      // sheet; nestedScrollEnabled is what lets it move inside the sheet's
      // own ScrollView on Android.
      <ScrollView
        style={styles.notesBox}
        contentContainerStyle={styles.notesContent}
        nestedScrollEnabled
        showsVerticalScrollIndicator
      >
        <AppText
          weight="medium"
          size={12}
          color={COLORS.black1}
          style={styles.notesText}
        >
          {value}
        </AppText>
      </ScrollView>
    ) : (
      <View style={styles.fieldValueBox}>
        <AppText
          weight="medium"
          size={12}
          color={COLORS.liteBlack}
          style={styles.fieldValueText}
        >
          {value}
        </AppText>
      </View>
    )}
  </View>
);

/** One upload field's carousel. Paging is per-section, not per-sheet. */
const MediaSection = ({ group }: { group: QuoteMediaGroup }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const activeItem = group.items[activeIndex];
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === group.items.length - 1;

  if (!activeItem) {
    return null;
  }

  return (
    <View style={styles.mediaSection}>
      <View style={styles.mediaHeaderRow}>
        <AppText
          weight="regular"
          size={12}
          color={COLORS.grey1}
          style={styles.mediaHeaderLabel}
        >
          {group.label || 'Uploaded media'}
          {group.isRequired && (
            <AppText weight="regular" size={12} color={COLORS.red}>
              *
            </AppText>
          )}
        </AppText>
        {/* A single image needs no pager. */}
        {group.items.length > 1 ? (
          <View style={styles.paginationRow}>
            <Pressable
              hitSlop={8}
              disabled={isFirst}
              onPress={() => setActiveIndex(prev => Math.max(0, prev - 1))}
              style={[
                styles.paginationArrow,
                isFirst && styles.paginationArrowDisabled,
              ]}
            >
              <ArrowLeftIcon width={14} height={14} />
            </Pressable>
            <AppText
              weight="regular"
              size={12}
              color={COLORS.primary}
              style={styles.paginationText}
            >
              {activeIndex + 1}/{group.items.length}
            </AppText>
            <Pressable
              hitSlop={8}
              disabled={isLast}
              onPress={() =>
                setActiveIndex(prev =>
                  Math.min(group.items.length - 1, prev + 1),
                )
              }
              style={[
                styles.paginationArrow,
                isLast && styles.paginationArrowDisabled,
              ]}
            >
              <ArrowRightIcon width={14} height={14} />
            </Pressable>
          </View>
        ) : null}
      </View>
      <Image
        source={activeItem.source}
        style={styles.mediaImage}
        resizeMode="cover"
      />
    </View>
  );
};

const RequestedQuotationSheet: React.FC<RequestedQuotationSheetProps> = ({
  visible,
  onClose,
  onEdit,
  address,
  items,
  isLoading = false,
}) => {
  console.log('RequestedQuotationSheet items:', items); // Debugging log
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.panel}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close requested quotation"
            onPress={onClose}
          >
            <View style={styles.handle} />
          </Pressable>
          <View style={styles.titleWrap}>
            <AppText
              weight="medium"
              size={16}
              color={COLORS.black1}
              style={styles.title}
            >
              Requested quotation
            </AppText>
            <Pressable
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Edit quotation"
              onPress={onEdit}
            >
              <Image
                source={require('../../assets/Edit_quote.png')}
                style={styles.editIcon}
                resizeMode="contain"
              />
            </Pressable>
          </View>
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {address ? (
              <View style={styles.addressCard}>
                <View style={styles.addressHeader}>
                  <LocationIcon width={16} height={16} />
                  <AppText
                    weight="regular"
                    size={12}
                    color={COLORS.textDark}
                    style={styles.addressLabel}
                  >
                    Service providing address
                  </AppText>
                </View>
                <View style={styles.addressBody}>
                  <View style={styles.homeRow}>
                    <HomeIcon width={17} height={17} />
                    <AppText
                      weight="semibold"
                      size={14}
                      color={COLORS.liteBlack}
                      style={styles.homeTitle}
                    >
                      {address.label}
                    </AppText>
                  </View>
                  <AppText
                    weight="regular"
                    size={12}
                    color={COLORS.darkGrey}
                    style={styles.addressText}
                  >
                    {address.addressLine}
                  </AppText>
                  <AppText
                    weight="medium"
                    size={14}
                    color={COLORS.textDark}
                    style={styles.phoneText}
                  >
                    {address.phone}
                  </AppText>
                </View>
              </View>
            ) : null}

            {isLoading ? (
              <View style={styles.detailLoading}>
                <ActivityIndicator size="small" color={COLORS.primary} />
              </View>
            ) : (
              items.map(item =>
                item.type === 'field' ? (
                  <ReadOnlyField
                    key={`field-${item.field.id}`}
                    {...item.field}
                    isRequired={item.field.isRequired}
                  />
                ) : (
                  <MediaSection
                    key={`media-${item.group.fieldId}`}
                    group={item.group}
                  />
                ),
              )
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default RequestedQuotationSheet;
