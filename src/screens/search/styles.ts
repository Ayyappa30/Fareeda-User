import { Dimensions, StyleSheet } from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

const { width } = Dimensions.get('window');
const horizontalPadding = scale(16);
const packageGap = scale(14);
const packageWidth = (width - horizontalPadding * 2 - packageGap) / 2;

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: COLORS.white,
    paddingHorizontal: horizontalPadding,
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(14),
  },
  searchBar: {
    height: 52,
    borderWidth: 1,
    borderColor: '#204F51',
    borderRadius: moderateScale(14),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  headerIconButton: {
    width: scale(42),
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    lineHeight: moderateScale(30),
    marginTop: -verticalScale(2),
  },
  imgStyle: {
    width: '100%',
    height: verticalScale(22),
    alignItems: 'center',
    justifyContent: 'center',
    // Solid fallback so the label stays readable if the artwork fails to load.
    backgroundColor: COLORS.borderPrimary,
    borderTopLeftRadius: moderateScale(14),
    borderTopRightRadius: moderateScale(14),
    overflow: 'hidden',
  },
  imgRadius: {
    borderTopLeftRadius: moderateScale(14),
    borderTopRightRadius: moderateScale(14),
  },
  closeIcon: {
    lineHeight: moderateScale(30),
    marginTop: -verticalScale(1),
  },
  searchInput: {
    flex: 1,
    paddingVertical: 0,
    fontFamily: 'GeneralSans-Regular',
    fontSize: moderateScale(12),
    color: COLORS.liteBlack,
  },
  container: {
    flex: 1,
  },
  divider: {
    flex: 1,
    backgroundColor: '#F2F2F2',
  },
  suggestionContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: horizontalPadding,
    maxHeight: 260,
    overflow: 'hidden',
  },
  contentContainer: {
    paddingHorizontal: horizontalPadding,
    paddingBottom: verticalScale(28),
  },
  resultsHeaderContainer: {
    paddingHorizontal: horizontalPadding,
    paddingTop: verticalScale(24),
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: verticalScale(24),
  },
  recentChipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    // gap: scale(10),
    marginTop: verticalScale(12),
    // marginBottom: 12
  },
  recentChip: {
    height: verticalScale(28),
    minWidth: scale(82),
    maxWidth: '100%',
    paddingHorizontal: scale(10),
    borderWidth: 0.5,
    borderColor: COLORS.grey,
    borderRadius: moderateScale(6),
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(10),
    marginRight: scale(10),
  },
  clockIcon: {
    marginRight: scale(5),
    // lineHeight: moderateScale(15),
  },
  sectionTitle: {
    marginTop: verticalScale(20),
    marginBottom: verticalScale(12),
  },
  recentPopularSectionTitle: {
    marginTop: verticalScale(14),
  },
  packageContainer: {
    marginTop: verticalScale(20),
  },
  trendWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(14),
  },
  trendChip: {
    minHeight: verticalScale(28),
    maxWidth: '100%',
    paddingHorizontal: scale(6),
    borderWidth: 0.5,
    borderColor: COLORS.primary,
    borderRadius: moderateScale(6),
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendIcon: {
    flex: 1,
    marginLeft: scale(6),
  },
  suggestionWrap: {
    // marginTop: -verticalScale(4),
    marginBottom: verticalScale(8),
  },
  suggestionRow: {
    minHeight: verticalScale(36),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(14),
  },
  // resultsBlock: {
  //   marginTop: verticalScale(2),
  // },
  serviceRow: {
    paddingRight: scale(16),
  },
  serviceCard: {
    width: scale(104),
    alignItems: 'center',
    // Room above the tile for the icon that overflows its top edge.
    paddingTop: verticalScale(20),
  },
  serviceItem: {
    width: scale(100),
    height: verticalScale(78),
    alignItems: 'center',
  },
  serviceTile: {
    height: 78,
    width: scale(104),
    borderRadius: moderateScale(14),
    backgroundColor: COLORS.white,
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey1,
    // Let the icon pop out above the tile instead of being clipped inside it.
    overflow: 'visible',
  },
  serviceIconWrap: {
    position: 'absolute',
    top: -verticalScale(18.5),
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceIcon: {
    width: moderateScale(70),
    height: verticalScale(70),
  },
  serviceSeparator: {
    width: scale(10),
  },
  serviceTitle: {
    // width: '100%',
    maxWidth: scale(104),
    marginTop: verticalScale(8),
    textAlign: 'center',
    fontWeight: 400,
    letterSpacing: -0.5,
  },
  packageGrid: {
    rowGap: verticalScale(16),
    paddingBottom: verticalScale(28),
  },
  packageGridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalPadding,
  },
  packageCard: {
    width: packageWidth,
  },
  packageImageWrap: {
    width: '100%',
    height: verticalScale(120),
    borderRadius: moderateScale(14),
    // Visible so the "Most booked" ribbon keeps its folded tail; the artwork
    // and the subscription strip are clipped by packageImageClip instead.
    overflow: 'visible',
    backgroundColor: COLORS.white,
  },
  packageImageClip: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: moderateScale(14),
    overflow: 'hidden',
  },
  // Full-width strip pinned to the bottom of the artwork, matching the home
  // and service listings. Replaces a negative-margin hack that pushed the
  // banner out of the card, so it never rendered.
  subscriptionStrip: {
    position: 'absolute',
    bottom: 0,
    left: scale(8),
    right: scale(8),
  },
  packageImage: {
    width: '100%',
    height: verticalScale(120),
    borderRadius: moderateScale(14),
    resizeMode: 'cover',
    backgroundColor: COLORS.white,
  },
  packageImageFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(14),
  },
  packageFallbackImage: {
    width: 48,
    height: 48,
  },
  bookedContainer: {
    flexDirection: 'row',
    position: 'absolute',
    top: 10,
    left: 0,
  },
  bookedBadge: {
    height: 32,
    width: 20,
    resizeMode: 'contain',
    position: 'absolute',
    top: 0,
    left: -13,
  },
  mostBookedBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    minHeight: verticalScale(16),
    paddingHorizontal: scale(8),
    borderTopRightRadius: moderateScale(6),
    borderBottomRightRadius: moderateScale(6),
    justifyContent: 'center',
    backgroundColor: COLORS.titleColor,
  },
  subscriptionBadge: {
    position: 'absolute',
    bottom: 0,
    left: scale(18),
    right: scale(18),
    minHeight: verticalScale(20),
    borderTopLeftRadius: moderateScale(8),
    borderTopRightRadius: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#666DFF',
  },
  packageTitle: {
    marginTop: verticalScale(9),
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(5),
  },
  ratingText: {
    marginHorizontal: scale(3),
  },
  startsFrom: {
    marginTop: verticalScale(7),
  },
  priceRow: {
    marginTop: verticalScale(1),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceTextRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexShrink: 1,
  },
  oldPrice: {
    marginLeft: scale(5),
    textDecorationLine: 'line-through',
  },
  addButton: {
    width: scale(26),
    height: scale(26),
    borderWidth: 0.5,
    borderColor: COLORS.primary,
    borderRadius: moderateScale(5),
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: scale(8),
  },
  addText: {
    lineHeight: moderateScale(23),
    marginTop: -verticalScale(1),
  },
});
