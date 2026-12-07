import React from 'react';
import { Pressable, TextInput, View } from 'react-native';
import ArrowDownFaqIcon from '../../assets/svg/arrow-down-faq.svg';
import ArrowUpFaqIcon from '../../assets/svg/arrow-up-faq.svg';
import AvgColorIcon from '../../assets/svg/avg-color';
import AvgReviewIcon from '../../assets/svg/avg-review';
import GoodColorIcon from '../../assets/svg/good-color';
import GoodReviewIcon from '../../assets/svg/good-review';
import ImpressColorIcon from '../../assets/svg/impress-color';
import ImpressReviewIcon from '../../assets/svg/impress-review';
import NotInterestColorIcon from '../../assets/svg/notinterest-color';
import NotSatisfyReviewIcon from '../../assets/svg/notsatisfy-review';
import ReviewPencilIcon from '../../assets/svg/review-pencil';
import ReviewSubmittedIcon from '../../assets/svg/review-submitted';
import StaffImageIcon from '../../assets/svg/staff-image.svg';
import StarDullIcon from '../../assets/svg/star-dull.svg';
import StarIcon from '../../assets/svg/star.svg';
import WorstColorIcon from '../../assets/svg/worst-color';
import WorstReviewIcon from '../../assets/svg/worst-review';
import { AppText } from '../../components';
import { showToast } from '../../components/toastMessage';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { submitBookingReviewRequest } from '../../redux/slices/bookingSlice';
import { COLORS } from '../../themes';
import { styles } from './styles';
import { AssignedStaffItem, ReviewStaffRating } from './types';

export const REVIEW_OPTIONS = [
  {
    label: 'Worst',
    rating: 1,
    icon: WorstReviewIcon,
    activeIcon: WorstColorIcon,
  },
  {
    label: 'Not satisfied',
    rating: 2,
    icon: NotSatisfyReviewIcon,
    activeIcon: NotInterestColorIcon,
  },
  {
    label: 'Average',
    rating: 3,
    icon: AvgReviewIcon,
    activeIcon: AvgColorIcon,
  },
  { label: 'Good', rating: 4, icon: GoodReviewIcon, activeIcon: GoodColorIcon },
  {
    label: 'Impressed',
    rating: 5,
    icon: ImpressReviewIcon,
    activeIcon: ImpressColorIcon,
  },
];

export const ReviewStars = ({
  rating,
  onSelect,
  readOnly = false,
}: {
  rating: number;
  onSelect?: (rating: number) => void;
  readOnly?: boolean;
}) => (
  <View style={styles.reviewStarsRow}>
    {Array.from({ length: 5 }).map((_, index) => (
      <Pressable
        key={`review-star-${index}`}
        onPress={
          readOnly
            ? undefined
            : () => onSelect?.(rating === index + 1 ? 0 : index + 1)
        }
        hitSlop={readOnly ? 0 : 6}
        disabled={readOnly}
      >
        {index < rating ? (
          <StarIcon width={28} height={28} />
        ) : (
          <StarDullIcon width={28} height={28} />
        )}
      </Pressable>
    ))}
  </View>
);

export const StaffReviewRow = ({
  name,
  rating,
  onRatingChange,
  readOnly = false,
}: {
  name: string;
  rating: number;
  onRatingChange?: (rating: number) => void;
  readOnly?: boolean;
}) => (
  <View style={styles.staffReviewCard}>
    <View style={styles.staffReviewHeader}>
      <StaffImageIcon width={26} height={26} />
      <AppText weight="medium" size={14} style={styles.staffReviewName}>
        {name}
      </AppText>
    </View>
    <ReviewStars
      rating={rating}
      onSelect={onRatingChange}
      readOnly={readOnly}
    />
  </View>
);

export const ReviewOptionsRow = ({
  selectedRating,
  onSelect,
  readOnly = false,
}: {
  selectedRating: number;
  onSelect?: (rating: number) => void;
  readOnly?: boolean;
}) => (
  <View style={styles.reviewOptionsRow}>
    {REVIEW_OPTIONS.map(option => {
      const isSelected = selectedRating === option.rating;
      const Icon = isSelected ? option.activeIcon : option.icon;

      if (readOnly) {
        return (
          <View key={option.label} style={styles.reviewOption}>
            <Icon width={28} height={28} />
            <AppText weight="regular" size={10} style={styles.reviewOptionText}>
              {option.label}
            </AppText>
          </View>
        );
      }

      return (
        <Pressable
          key={option.label}
          onPress={() =>
            onSelect?.(selectedRating === option.rating ? 0 : option.rating)
          }
          style={styles.reviewOption}
        >
          <Icon width={28} height={28} />
          <AppText weight="regular" size={10} style={styles.reviewOptionText}>
            {option.label}
          </AppText>
        </Pressable>
      );
    })}
  </View>
);

// export const SubmittedReviewCard = ({
//   staffs = [],
//   rating = 0,
//   reviewComment,
//   staffRatings = [],
//   reviewSectionLabel = 'Your reviews/ratings',
// }: {
//   staffs?: AssignedStaffItem[];
//   rating?: number;
//   reviewComment?: string;
//   staffRatings?: ReviewStaffRating[];
//   reviewSectionLabel?: string;
// }) => {
//   const [expanded, setExpanded] = React.useState(false);

//   return (
//     <View style={styles.ratingCard}>
//       <View style={styles.reviewHeader}>
//         <View style={styles.reviewHeaderCopy}>
//           <AppText weight="regular" size={12} style={styles.reviewIntroText}>
//             Your reviews inspire us to improve!
//           </AppText>
//         </View>
//         <Pressable
//           onPress={() => setExpanded(current => !current)}
//           hitSlop={8}
//           style={styles.reviewToggleButton}
//         >
//           {expanded ? (
//             <ArrowUpFaqIcon width={14} height={14} />
//           ) : (
//             <ArrowDownFaqIcon width={14} height={14} />
//           )}
//         </Pressable>
//       </View>

//       <AppText weight="regular" size={12} style={styles.reviewSectionLabel}>
//         {reviewSectionLabel}
//       </AppText>
//       <ReviewOptionsRow selectedRating={rating} readOnly />

//       {reviewComment ? (
//         <View style={styles.ratingCommentBox}>
//           <AppText weight="regular" size={12} style={styles.ratingCommentText}>
//             {reviewComment}
//           </AppText>
//         </View>
//       ) : null}

//       {expanded ? (
//         <View style={styles.staffReviewsList}>
//           {staffs.map((staff, index) => (
//             <StaffReviewRow
//               key={`submitted-staff-${index}-${staff.staffId ?? staff.name}`}
//               name={staff.name}
//               rating={getStaffReviewRating(staff, index, staffRatings)}
//               readOnly
//             />
//           ))}
//         </View>
//       ) : null}
//     </View>
//   );
// };

export const SubmittedReviewCard = () => (
  <View style={styles.ratingCard}>
    <View style={styles.reviewHeader}>
      <View style={styles.reviewHeaderCopy}>
        <AppText weight="regular" size={12} style={styles.reviewIntroText}>
          Your reviews inspire us to improve!
        </AppText>
      </View>
    </View>
    <View style={styles.reviewSubmittedContent}>
      <ReviewSubmittedIcon width={220} height={220} />
      <AppText weight="semibold" size={20} style={styles.reviewSubmittedText}>
        Thanks for submitting
      </AppText>
    </View>
  </View>
);
export const RatingPromptCard = ({
  bookingId,
  orderItemId,
  staffs = [],
  reviewSectionLabel = 'Rate our service/package',
}: {
  bookingId?: string | number;
  orderItemId?: string | number;
  staffs?: AssignedStaffItem[];
  reviewSectionLabel?: string;
}) => {
  const dispatch = useAppDispatch();
  const submitBookingReviewIsLoading = useAppSelector(
    state => state.booking.submitBookingReviewIsLoading,
  );
  const reviewStaffs = staffs;
  const [staffRatings, setStaffRatings] = React.useState<
    Record<string, number>
  >({});
  const [selectedReviewRating, setSelectedReviewRating] =
    React.useState<number>(0);
  const [reviewComment, setReviewComment] = React.useState('');
  const [isReviewSubmitted, setIsReviewSubmitted] = React.useState(false);

  const updateStaffRating = (staffKey: string, rating: number) => {
    setStaffRatings(current => ({
      ...current,
      [staffKey]: rating,
    }));
  };

  const handleSubmitReview = React.useCallback(() => {
    const normalizedComment = reviewComment.trim();

    if (!bookingId) {
      showToast('error', 'Booking id missing. Please try again', '');
      return;
    }
    if (!orderItemId) {
      showToast('error', 'Package id missing. Please try again', '');
      return;
    }

    const staffRatingsPayload = reviewStaffs
      .map((staff, index) => {
        const staffKey = `${staff.name}-${index}`;
        const rating = staffRatings[staffKey] ?? 0;

        if (!rating || staff.staffId === undefined || staff.staffId === null) {
          return null;
        }

        return {
          staffId: staff.staffId,
          rating,
          comment: '',
        };
      })
      .filter(Boolean) as Array<{
      staffId: string | number;
      rating: number;
      comment: string;
    }>;

    // The package rating (emoji row) and the per-staff stars are separate
    // inputs. Gating on the package rating alone blocked a review where the
    // user had rated only the staff, so accept either one.
    if (!selectedReviewRating && staffRatingsPayload.length === 0) {
      showToast('error', 'Please select a rating', '');
      return;
    }

    // The API expects a package rating on every review, so when only the staff
    // were rated derive it from their average instead of sending 0.
    const packageRating =
      selectedReviewRating ||
      Math.round(
        staffRatingsPayload.reduce((total, item) => total + item.rating, 0) /
          staffRatingsPayload.length,
      );

    dispatch(
      submitBookingReviewRequest({
        bookingId,
        orderItemId,
        data: {
          rating: packageRating,
          comment: normalizedComment,
          ...(staffRatingsPayload.length > 0
            ? { staffRatings: staffRatingsPayload }
            : {}),
        },
        callBack: () => {
          setIsReviewSubmitted(true);
          showToast('success', 'Review submitted successfully', '');
        },
        errCallBack: (error: any) => {
          showToast('error', String(error), '');
        },
      }),
    );
  }, [
    bookingId,
    orderItemId,
    dispatch,
    reviewComment,
    reviewStaffs,
    selectedReviewRating,
    staffRatings,
  ]);

  if (isReviewSubmitted) {
    return <SubmittedReviewCard />;
  }

  return (
    <View style={styles.ratingCard}>
      <View style={styles.reviewHeader}>
        <View style={styles.reviewHeaderCopy}>
          <AppText weight="regular" size={12} style={styles.reviewIntroText}>
            Your reviews inspire us to improve!
          </AppText>
        </View>
        <ReviewPencilIcon
          width={72}
          height={54}
          style={styles.reviewPencilIcon}
        />
      </View>
      <AppText weight="regular" size={12} style={styles.reviewSectionLabel}>
        {reviewSectionLabel}
      </AppText>
      <ReviewOptionsRow
        selectedRating={selectedReviewRating}
        onSelect={rating =>
          setSelectedReviewRating(current => (current === rating ? 0 : rating))
        }
      />

      <View style={styles.reviewCommentBox}>
        <AppText weight="regular" size={10} style={styles.reviewCommentLabel}>
          Give your Comments
        </AppText>
        <TextInput
          value={reviewComment}
          onChangeText={setReviewComment}
          // placeholder="Nambi Rajan"
          placeholderTextColor={COLORS.borderGrey}
          multiline
          textAlignVertical="top"
          style={styles.reviewCommentInput}
        />
      </View>

      <View style={styles.staffReviewsList}>
        {reviewStaffs.map((staff, index) => (
          <StaffReviewRow
            key={`${staff.name}-${staff.staffId ?? index}`}
            name={staff.name}
            rating={staffRatings[`${staff.name}-${index}`] ?? 0}
            onRatingChange={rating =>
              updateStaffRating(`${staff.name}-${index}`, rating)
            }
          />
        ))}
      </View>

      <Pressable
        style={[
          styles.reviewSubmitButton,
          submitBookingReviewIsLoading && styles.reviewSubmitButtonDisabled,
        ]}
        onPress={handleSubmitReview}
        disabled={submitBookingReviewIsLoading}
      >
        <AppText weight="regular" size={12} style={styles.reviewSubmitText}>
          {submitBookingReviewIsLoading ? 'Submitting...' : 'Submit'}
        </AppText>
      </Pressable>
    </View>
  );
};
