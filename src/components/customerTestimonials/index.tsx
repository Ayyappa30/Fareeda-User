import React from 'react';
import {
  FlatList,
  Image,
  ImageSourcePropType,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';

import { star as StarIcon } from '../../assets/svg';
import AppText from '../appText';
import { COLORS } from '../../themes';
import { getInitials } from '../../utility/common';
import { styles } from './styles';

type TestimonialItem = {
  id: string;
  name: string;
  location: string;
  description: string;
  /** Out of MAX_RATING. Falls back to a full score when not supplied. */
  rating?: number;
  /** Real photo when one exists; otherwise an initials avatar is drawn. */
  avatar?: ImageSourcePropType;
};

const MAX_RATING = 5;
// Only a filled star asset exists, so unfilled ones are the same icon dimmed.
const EMPTY_STAR_OPACITY = 0.25;

// No per-person photos ship with the app, so each reviewer gets an initials
// avatar on a colour picked from their name. Deterministic, so the same person
// keeps the same colour across renders and screens.
const AVATAR_COLORS = ['#D0EBEC', '#FDE2D5', '#E3E0F7', '#DCEFD9', '#FBE7C6'];

const getAvatarColor = (name: string) => {
  const seed = String(name ?? '')
    .split('')
    .reduce((total, character) => total + character.charCodeAt(0), 0);

  return AVATAR_COLORS[seed % AVATAR_COLORS.length];
};

type CustomerTestimonialsProps = {
  style?: StyleProp<ViewStyle>;
  data?: TestimonialItem[];
};

// Placeholder copy shown until real reviews are passed in via `data`.
const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'susan',
    name: 'Susan',
    location: 'Dubai Marina',
    description:
      'The service team arrived on time and explained the complete process clearly. The treatment was very effective, and we noticed a huge difference within a few days.',
    rating: 5,
  },
  {
    id: 'omar',
    name: 'Omar',
    location: 'Business Bay',
    description:
      'Booking took less than a minute and the crew turned up the same afternoon. They worked around our furniture carefully and left the apartment spotless.',
    rating: 4,
  },
  {
    id: 'priya',
    name: 'Priya',
    location: 'Jumeirah',
    description:
      'We use the monthly subscription for our villa. Having the same trusted team each visit makes a real difference, and the reminders mean I never have to chase anyone.',
    rating: 5,
  },
  {
    id: 'daniel',
    name: 'Daniel',
    location: 'Al Barsha',
    description:
      'Fair pricing with no surprises at the end. The handyman spotted a leak we had missed and fixed it on the spot rather than booking another visit.',
    rating: 4,
  },
];

const TESTIMONIAL_PAGE_SIZE = 4;

const TestimonialSeparator = () => <View style={styles.testimonialSeparator} />;

const CustomerTestimonials = ({
  style,
  data = DEFAULT_TESTIMONIALS,
}: CustomerTestimonialsProps) => {
  const [testimonialPage, setTestimonialPage] = React.useState(1);
  const paginatedTestimonials = React.useMemo(
    () => data.slice(0, testimonialPage * TESTIMONIAL_PAGE_SIZE),
    [data, testimonialPage],
  );

  React.useEffect(() => {
    setTestimonialPage(1);
  }, [data]);

  const loadMoreTestimonials = React.useCallback(() => {
    setTestimonialPage(currentPage =>
      currentPage * TESTIMONIAL_PAGE_SIZE >= data.length
        ? currentPage
        : currentPage + 1,
    );
  }, [data.length]);

  const renderTestimonial = ({ item }: { item: TestimonialItem }) => (
    <View style={styles.testimonialCard}>
      <View style={styles.testimonialStars}>
        {Array.from({ length: MAX_RATING }).map((_, index) => (
          <StarIcon
            key={`testimonial-star-${item.id}-${index}`}
            width={14}
            height={14}
            opacity={
              index < (item.rating ?? MAX_RATING) ? 1 : EMPTY_STAR_OPACITY
            }
          />
        ))}
      </View>
      <AppText
        size={14}
        color={COLORS.darkGrey}
        style={styles.testimonialDescription}
      >
        {item.description}
      </AppText>
      <View style={styles.testimonialDivider} />
      <View style={styles.testimonialUserRow}>
        {item.avatar ? (
          <Image source={item.avatar} style={styles.avatarImage} />
        ) : (
          <View
            style={[
              styles.avatarImage,
              styles.avatarFallback,
              { backgroundColor: getAvatarColor(item.name) },
            ]}
          >
            <AppText weight="semibold" size={13} color={COLORS.liteBlack}>
              {getInitials(item.name)}
            </AppText>
          </View>
        )}
        <View style={styles.nameRow}>
          <AppText
            weight="semibold"
            size={14}
            color={COLORS.liteBlack}
            style={styles.staffName}
          >
            {item.name}
          </AppText>
          <AppText size={12} color={COLORS.grey} style={styles.staffLocation}>
            {item.location}
          </AppText>
        </View>
      </View>
    </View>
  );

  return (
    <View style={[styles.wordsSection, style]}>
      <View style={styles.wordsHeader}>
        <AppText
          weight="medium"
          size={18}
          color={COLORS.black1}
          style={styles.wordsTitle}
        >
          Words from{'\n'}our customers
        </AppText>
        <View style={styles.wordsImageWrap}>
          <StarIcon width={10} height={10} style={styles.wordsStarTop} />
          <StarIcon width={10} height={10} style={styles.wordsStarLeft} />
          <StarIcon width={10} height={10} style={styles.wordsStarBottom} />
          <Image
            source={require('../../assets/customer-rating.png')}
            style={styles.wordsPeopleImage}
          />
        </View>
      </View>
      <View style={styles.wordsDivider} />
      <FlatList
        horizontal
        data={paginatedTestimonials}
        keyExtractor={item => item.id}
        renderItem={renderTestimonial}
        contentContainerStyle={styles.testimonialList}
        ItemSeparatorComponent={TestimonialSeparator}
        onEndReached={loadMoreTestimonials}
        onEndReachedThreshold={0.4}
        initialNumToRender={2}
        maxToRenderPerBatch={2}
        windowSize={2}
        removeClippedSubviews
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
};

export default CustomerTestimonials;
