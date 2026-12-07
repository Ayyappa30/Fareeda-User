import { Dimensions, StyleSheet } from 'react-native';
import { COLORS, FONTS } from '../../themes';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

const { width } = Dimensions.get('window');
const HERO_HORIZONTAL_PADDING = moderateScale(16);
const HEADER_LEFT_COLUMN_WIDTH =
  width - HERO_HORIZONTAL_PADDING * 2 - moderateScale(72);
const HERO_TITLE_LINE_HEIGHT = verticalScale(40);
const HERO_SUBTITLE_LINE_HEIGHT = verticalScale(16);
const QUOTE_CARD_HEIGHT = verticalScale(180);
export const QUOTE_CARD_WIDTH = width - moderateScale(32);
export const QUOTE_CARD_HEIGHT_VALUE = QUOTE_CARD_HEIGHT;
// Figma "Blured Card" is a fixed 328pt-wide carousel card (not full-width).
export const MOST_BOOKED_CARD_WIDTH = moderateScale(328);
export const MOST_BOOKED_SEPARATOR_WIDTH = scale(12);
export const ADDRESS_SHEET_CARD_WIDTH = width - moderateScale(220);
export const ADDRESS_SHEET_SEPARATOR_WIDTH = scale(12);

export const styles = StyleSheet.create({
  container: { flex: 1, padding: 0 },
  screen: { flex: 1, backgroundColor: COLORS.backgroundGrey },
  bodyContentContainer: {
    flexGrow: 1,
    paddingBottom: verticalScale(90),
  },
  heroSection: {
    minHeight: verticalScale(340),
    // paddingTop is applied inline from the sticky header's measured height so
    // the hero reserves exactly the space the header occupies on this device.
    // paddingBottom: moderateScale(18),
    overflow: 'hidden',
    paddingHorizontal: 0,
  },
  stickyHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    // Above the scrolling body so hero art and cards always pass underneath it.
    zIndex: 10,
    elevation: 10,
  },
  stickyHeaderBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.primary,
    borderBottomLeftRadius: moderateScale(20),
    borderBottomRightRadius: moderateScale(20),
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: moderateScale(12),
  },
  stickyHeaderContent: {
    paddingHorizontal: HERO_HORIZONTAL_PADDING,
    // Keeps the backdrop extending a little past the search bar in both the
    // expanded and compact states.
    paddingBottom: verticalScale(12),
  },
  heroBackgroundImage: {},
  heroInner: {
    flex: 1,
    paddingHorizontal: HERO_HORIZONTAL_PADDING,
  },
  homeContent: {
    paddingHorizontal: moderateScale(16),
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoContainer: {},
  heroLogo: {
    width: moderateScale(132),
    height: verticalScale(28),
  },
  cartButton: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationRow: {
    width: HEADER_LEFT_COLUMN_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: moderateScale(8),
  },
  locationContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: moderateScale(8),
  },
  locationAddressGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  locationIcon: {
    marginRight: scale(4),
  },
  locationLabel: {
    ...FONTS.txtStyleFuturaSemiBold(12, COLORS.white),
    fontWeight: '600',
    flexShrink: 0,
    marginLeft: 2,
  },
  locationSetPill: {
    minWidth: scale(28),
    height: verticalScale(16),
    borderRadius: moderateScale(8),
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: scale(6),
    paddingHorizontal: scale(6),
  },
  locationSetPillText: {
    letterSpacing: -0.2,
  },
  locationText: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.white),
    flexShrink: 1,
    fontWeight: '400',
  },
  locationTextWithAddress: {
    flex: 1,
    width: scale(157),
  },
  locationTextPlaceholder: {
    flexShrink: 0,
  },
  locationChevron: {
    flexShrink: 0,
    marginLeft: scale(4),
  },
  searchBox: {
    // height: verticalScale(52),
    // Breathing room between the logo/address/cart row and the search bar.
    marginTop: verticalScale(22),
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    // paddingLeft: moderateScale(16),
    // paddingRight: moderateScale(17),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 0.5,
    borderColor: COLORS.borderPrimary,
  },
  searchText: {
    ...FONTS.txtStyleFuturaRegular(12, '#747474'),
    flex: 1,
    fontWeight: 400,
  },
  heroContentRow: {
    marginTop: 15,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  heroCopy: {
    width: '64%',
    alignSelf: 'stretch',
    // justifyContent: 'flex-end',
    paddingBottom: moderateScale(8),
  },
  homeImage: {
    width: '36%',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    paddingBottom: moderateScale(8),
  },
  heroTitle: {
    ...FONTS.txtStyleFuturaBold(32, COLORS.borderGrey1),
    lineHeight: HERO_TITLE_LINE_HEIGHT,
    letterSpacing: -1,
    // fontWeight:'700'
  },
  heroSubtitle: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.subtitleText),
    lineHeight: HERO_SUBTITLE_LINE_HEIGHT,
    marginTop: moderateScale(8),
    fontWeight: 400,
    letterSpacing: -0.5,
  },
  heroWorkerImage: {
    width: scale(152),
    height: verticalScale(169),
  },
  profileBadge: {
    width: moderateScale(52),
    height: moderateScale(52),
    borderRadius: moderateScale(16),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    ...FONTS.txtStyleFuturaSemiBold(22, '#234E63'),
  },
  sectionHeader: {
    marginTop: 0,
  },
  sectionTitle: {
    ...FONTS.txtStyleFuturaSemiBold(18, COLORS.darkBlack),
  },
  exploreSectionTitle: {
    marginTop: 0,
    marginBottom: verticalScale(12),
    fontWeight: 600,
    letterSpacing: -0.5,
  },
  serviceRow: {
    paddingRight: scale(16),
  },
  serviceCard: {
    alignItems: 'center',
    // Room above the tile for the icon that overflows its top edge.
    paddingTop: verticalScale(20),
  },
  serviceItem: {
    width: moderateScale(104),
    alignItems: 'stretch',
  },
  disabledServiceItem: {
    opacity: 0.55,
  },
  serviceTile: {
    height: 78,
    width: '100%',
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
  serviceImageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  serviceFallbackImage: {
    width: 48,
    height: 48,
  },
  serviceSeparator: {
    width: scale(10),
  },
  serviceImage: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
    resizeMode: 'cover',
    marginTop: verticalScale(-4),
  },
  serviceTitle: {
    // width: '100%',
    maxWidth: scale(104),
    marginTop: verticalScale(8),
    textAlign: 'center',
    fontWeight: 400,
    letterSpacing: -0.5,
  },
  homeSectionHeader: {
    marginTop: 0,
    marginBottom: verticalScale(10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mostBookedSectionHeader: {
    marginBottom: 12,
  },
  impactSectionHeader: {
    marginBottom: 12,
  },
  headerText: {
    fontWeight: 600,
    letterSpacing: -0.5,
  },
  sectionPager: {
    width: scale(16),
    height: verticalScale(6),
    borderRadius: moderateScale(4),
    backgroundColor: COLORS.borderGrey,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionPagerDot: {
    width: scale(3),
    height: scale(3),
    borderRadius: scale(1.5),
    backgroundColor: COLORS.white,
    marginHorizontal: scale(1),
  },
  packageList: {
    paddingLeft: scale(4),
    paddingRight: scale(16),
  },
  packageSeparator: {
    width: scale(12),
  },
  packageCard: {
    width: scale(130),
  },
  packageImageWrap: {
    width: '100%',
    height: verticalScale(100),
    borderRadius: 14,
    // Stays visible so the "Most booked" ribbon can keep its folded tail
    // outside the card. Everything that must respect the rounded corners goes
    // inside packageImageClip instead.
    overflow: 'visible',
    backgroundColor: COLORS.white,
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey1,
  },
  // Clips the artwork and the subscription strip to the card's rounded corners,
  // so neither the image nor the tag bleeds past the card silhouette.
  packageImageClip: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 14,
    overflow: 'hidden',
  },
  packageImageFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
  },
  packageFallbackImage: {
    width: 48,
    height: 48,
  },
  packageImage: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
    resizeMode: 'cover',
  },
  packageContent: {
    alignSelf: 'stretch',
    marginLeft: scale(3),
  },
  mostBookedTag: {
    position: 'absolute',
    top: 0,
    left: 0,
    minHeight: verticalScale(18),
    paddingHorizontal: scale(7),
    borderTopLeftRadius: moderateScale(4),
    borderBottomRightRadius: moderateScale(5),
    backgroundColor: COLORS.titleColor,
    justifyContent: 'center',
  },
  subscriptionTag: {
    position: 'absolute',
    left: scale(18),
    right: scale(18),
    bottom: 0,
    minHeight: verticalScale(17),
    borderTopLeftRadius: moderateScale(8),
    borderTopRightRadius: moderateScale(8),
    backgroundColor: '#4937D6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookedContainer: {
    flexDirection: 'row',
    position: 'absolute',
    top: verticalScale(10),
    left: 0,
  },
  bookedBadge: {
    height: 24,
    width: scale(20),
    resizeMode: 'contain',
    position: 'absolute',
    top: 0,
    left: -scale(12),
  },
  mostBookedBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    minHeight: verticalScale(16),
    paddingHorizontal: 4,
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
    justifyContent: 'center',
    backgroundColor: COLORS.titleColor,
    paddingVertical: 2,
  },
  bookedText: {
    fontWeight: 500,
    color: COLORS.borderGrey1,
  },
  centerContainer: {
    position: 'absolute',
    bottom: 0,
    left: scale(8),
    right: scale(8),
    overflow: 'hidden',
  },
  monthlyText: {
    letterSpacing: -0.2,
  },
  imgStyle: {
    width: '100%',
    // Explicit height: an ImageBackground sized only by its text can collapse
    // before the artwork resolves, which is what made the strip look blank.
    height: verticalScale(22),
    alignItems: 'center',
    justifyContent: 'center',
    // Solid fallback so the label stays readable if the artwork fails to load.
    backgroundColor: COLORS.borderPrimary,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    overflow: 'hidden',
    // paddingHorizontal: scale(4),
    // borderTopLeftRadius: 14,
    // borderTopRightRadius: 14,
    // overflow: 'hidden',
  },
  imgRadius: {
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  packageTitle: {
    width: '100%',
    marginTop: verticalScale(8),
    fontWeight: 500,
    letterSpacing: -0.5,
  },
  ratingRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  ratingText: {
    marginHorizontal: 4,
    fontWeight: 500,
    letterSpacing: -0.5,
  },

  reviewCount: {
    fontWeight: 400,
    letterSpacing: -0.2,
  },
  startsFrom: {
    width: '100%',
    marginTop: 6,
    fontWeight: 400,
    letterSpacing: -0.2,
  },
  priceText: {
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  packageFooter: {
    width: '100%',
    // flexDirection: 'row',
    // alignItems: 'flex-end',
    // justifyContent: 'space-between',
  },
  priceTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  price: {
    fontWeight: 600,
    letterSpacing: -0.5,
  },
  oldPrice: {
    marginLeft: 8,
    textDecorationLine: 'line-through',
    alignSelf: 'center',
    fontWeight: '400',
    letterSpacing: -0.2,
  },
  addButton: {
    // width: scale(22),
    // height: scale(22),
    padding: 6,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quoteCard: {
    height: QUOTE_CARD_HEIGHT,
    marginTop: 0,
    borderRadius: 20,
    overflow: 'hidden',
  },
  quoteSection: {
    paddingTop: 28,
  },
  testimonialSection: {
    paddingTop: 28,
  },
  quoteImage: {
    borderRadius: 20,
    resizeMode: 'cover',
    width: QUOTE_CARD_WIDTH + scale(28),
    transform: [{ translateX: scale(30) }],
  },
  quoteGradient: {
    ...StyleSheet.absoluteFillObject,
    width: QUOTE_CARD_WIDTH,
    height: QUOTE_CARD_HEIGHT,
  },
  quoteTint: {
    flex: 1,
    padding: 16,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  quoteTitle: {
    lineHeight: verticalScale(28),
    letterSpacing: -0.5,
  },
  quoteDescription: {
    marginTop: verticalScale(10),
    fontWeight: 400,
    letterSpacing: -0.5,
  },
  quoteButton: {
    // width: scale(84),
    // height: verticalScale(32),
    alignSelf: 'flex-start',
    borderRadius: 8,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(22),
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  quoteText: {
    fontWeight: 400,
    letterSpacing: -0.5,
  },
  mostBookedSection: {
    paddingTop: 28,
  },
  mostBookedSeparator: {
    width: MOST_BOOKED_SEPARATOR_WIDTH,
  },
  mostBookedPagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(6),
    marginTop: verticalScale(12),
  },
  mostBookedDot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: COLORS.borderGrey1,
  },
  mostBookedDotActive: {
    width: scale(16),
    backgroundColor: COLORS.primary,
  },
  mostBookedCard: {
    width: MOST_BOOKED_CARD_WIDTH,
    height: verticalScale(242),
    borderRadius: moderateScale(20),
    overflow: 'hidden',
  },
  mostBookedImage: {
    resizeMode: 'cover',
    width: '100%',
    height: '100%',
  },
  mostBookedOverlay: {
    // Figma: left glass panel is 150pt wide (of the 328pt card).
    width: moderateScale(150),
    height: '100%',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  mostBookedBlur: {
    ...StyleSheet.absoluteFillObject,
  },
  // Android has no usable live blur (see the note at the BlurView call site),
  // so the frosted panel is approximated with a flat translucent dark fill.
  // Sits under mostBookedOverlayTint, matching the iOS blur + tint stack.
  mostBookedBlurFallback: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(26, 26, 26, 0.45)',
  },
  // Figma tint over the blur (rgba(0,0,0,0.14)) so the light text stays legible.
  mostBookedOverlayTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.14)',
  },
  mostBookedOverlayContent: {
    flex: 1,
    // paddingHorizontal: scale(20),
    // paddingVertical: verticalScale(24),
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    justifyContent: 'center',
    padding: 20,
  },
  mostBookedTitle: {
    lineHeight: verticalScale(21),
    letterSpacing: -0.6,
    fontWeight: '600',
  },
  mostBookedDescription: {
    marginTop: 4,
    lineHeight: verticalScale(16),
    opacity: 0.86,
    fontWeight: '400',
  },
  mostBookedPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(2),
  },
  mostBookedOldPrice: {
    marginLeft: scale(6),
    textDecorationLine: 'line-through',
    opacity: 0.75,
    alignSelf: 'center',
    letterSpacing: -0.2,
    fontWeight: '400',
  },
  viewButton: {
    // height: verticalScale(28),
    borderRadius: 6,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(18),
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  viewText: {
    fontWeight: '400',
    letterSpacing: -0.5,
  },
  impactSection: {
    paddingTop: 28,
  },
  impactCard: {
    height: verticalScale(200),
    borderRadius: 20,
    overflow: 'hidden',
    flexDirection: 'row',
    backgroundColor: COLORS.white,
  },
  impactImageColumn: {
    flex: 1,
  },
  impactImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  impactDivider: {
    width: scale(1),
    backgroundColor: COLORS.white,
  },
  impactBadge: {
    position: 'absolute',
    bottom: verticalScale(8),
    borderRadius: 6,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    padding: 5,
  },
  beforeBadge: {
    left: scale(8),
  },
  afterBadge: {
    right: scale(8),
  },
  impactText: {
    fontWeight: 400,
    letterSpacing: -0.5,
  },
  wordsSection: {
    marginTop: 0,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    paddingTop: 28,
    paddingBottom: 0,
    overflow: 'hidden',
  },
  wordsHeader: {
    height: verticalScale(48),
    paddingHorizontal: scale(16),
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  wordsTitle: {
    lineHeight: verticalScale(20),
    letterSpacing: -0.5,
    fontWeight: 500,
  },
  wordsImageWrap: {
    width: scale(104),
    height: verticalScale(48),
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  wordsPeopleImage: {
    position: 'absolute',
    width: scale(72),
    height: verticalScale(68),
    resizeMode: 'contain',
    top: -verticalScale(20),
    right: scale(-10),
  },
  wordsStarTop: {
    position: 'absolute',
    top: -verticalScale(18),
    right: scale(18),
    transform: [{ rotate: '-30deg' }],
  },
  wordsStarLeft: {
    position: 'absolute',
    top: -verticalScale(4),
    left: scale(45),
    transform: [{ rotate: '-120deg' }],
  },
  wordsStarBottom: {
    position: 'absolute',
    bottom: verticalScale(10),
    left: scale(35),
    transform: [{ rotate: '150deg' }],
  },
  wordsDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.borderGrey2,
  },
  testimonialList: {
    paddingHorizontal: scale(16),
    paddingTop: 20,
  },
  testimonialSeparator: {
    width: scale(12),
  },
  testimonialCard: {
    width: scale(230),
    minHeight: verticalScale(182),
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: COLORS.subtitleText,
    backgroundColor: COLORS.white,
    paddingHorizontal: scale(14),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(14),
  },
  testimonialStars: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: scale(2),
  },
  testimonialDescription: {
    marginTop: verticalScale(12),
    lineHeight: verticalScale(17),
    letterSpacing: -0.5,
  },
  testimonialDivider: {
    height: 0.5,
    backgroundColor: COLORS.subtitleText,
    marginTop: verticalScale(12),
  },
  testimonialUserRow: {
    marginTop: verticalScale(12),
    flexDirection: 'row',
  },
  avatarImage: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(15),
    marginRight: scale(10),
  },
  nameRow: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: 1,
  },
  staffName: {
    fontWeight: 600,
    letterSpacing: -0.5,
  },
  staffLocation: {
    fontWeight: 400,
    letterSpacing: -0.5,
  },
  footerBrandSection: {
    paddingTop: 28,
    marginBottom: 0,
  },
  footerLogo: {
    width: scale(135),
    height: verticalScale(131),
  },
  footerHeadline: {
    marginTop: 20,
    lineHeight: verticalScale(36),
    fontWeight: 600,
    letterSpacing: -1,
  },
  categoryList: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: moderateScale(14),
  },
  categoryCard: {
    flex: 1,
    borderRadius: moderateScale(18),
    padding: moderateScale(14),
    marginRight: moderateScale(10),
    minHeight: verticalScale(100),
  },
  categoryTitle: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.darkBlack),
    marginBottom: moderateScale(6),
  },
  categorySubtitle: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.darkBlack),
    opacity: 0.7,
  },
  featuredSection: {
    paddingTop: 28,
  },
  featuredCard: {
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(20),
    padding: moderateScale(18),
    marginTop: moderateScale(14),
    shadowColor: COLORS.darkBlack,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: moderateScale(14),
    elevation: 4,
  },
  featuredTag: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.primary),
    marginBottom: moderateScale(8),
  },
  featuredTitle: {
    ...FONTS.txtStyleFuturaSemiBold(20, COLORS.darkBlack),
    marginBottom: moderateScale(8),
  },
  featuredSubtitle: {
    ...FONTS.txtStyleFuturaRegular(13, COLORS.darkBlack),
    opacity: 0.8,
    marginBottom: moderateScale(14),
  },
  featuredFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  featuredPrice: {
    ...FONTS.txtStyleFuturaSemiBold(16, COLORS.primary),
  },
  featuredDuration: {
    ...FONTS.txtStyleFuturaRegular(13, COLORS.darkBlack),
    opacity: 0.7,
  },
  requestSection: {
    paddingTop: 28,
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(20),
    padding: moderateScale(18),
    shadowColor: COLORS.darkBlack,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: moderateScale(10),
    elevation: 3,
  },
  requestTitle: {
    ...FONTS.txtStyleFuturaSemiBold(16, COLORS.darkBlack),
    marginBottom: moderateScale(10),
  },
  requestDescription: {
    ...FONTS.txtStyleFuturaRegular(13, COLORS.darkBlack),
    opacity: 0.75,
    marginBottom: moderateScale(16),
  },
  requestButton: {
    backgroundColor: COLORS.primary,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(12),
    alignItems: 'center',
  },
  requestButtonText: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.white),
  },
  recentSection: {
    paddingTop: 28,
    marginBottom: 0,
  },
  recentList: {
    marginTop: moderateScale(14),
  },
  bookingCard: {
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(18),
    padding: moderateScale(16),
    marginBottom: moderateScale(12),
    shadowColor: COLORS.darkBlack,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: moderateScale(10),
    elevation: 2,
  },
  bookingTitle: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.darkBlack),
    marginBottom: moderateScale(6),
  },
  bookingSubtitle: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.darkBlack),
    opacity: 0.75,
    marginBottom: moderateScale(10),
  },
  bookingPrice: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.primary),
  },
  enableLocationContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(20),
    backgroundColor: '#F4FCFF',
  },
  enableLocationCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: moderateScale(24),
    backgroundColor: COLORS.white,
    padding: moderateScale(24),
    alignItems: 'center',
    shadowColor: COLORS.darkBlack,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: moderateScale(20),
    elevation: 6,
  },
  enableLocationIcon: {
    width: moderateScale(84),
    height: moderateScale(84),
    borderRadius: moderateScale(28),
    backgroundColor: '#E1F7FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: moderateScale(18),
  },
  enableLocationIconText: {
    fontSize: moderateScale(34),
  },
  enableLocationTitle: {
    ...FONTS.txtStyleFuturaSemiBold(22, COLORS.darkBlack),
    marginBottom: moderateScale(10),
    textAlign: 'center',
  },
  enableLocationDesc: {
    ...FONTS.txtStyleFuturaRegular(14, COLORS.darkBlack),
    opacity: 0.85,
    textAlign: 'center',
    marginBottom: moderateScale(20),
  },
  enableLocationButton: {
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: moderateScale(14),
    paddingVertical: moderateScale(14),
    alignItems: 'center',
  },
  enableLocationButtonText: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.white),
  },
  permissionHint: {
    ...FONTS.txtStyleFuturaRegular(13, COLORS.darkBlack),
    opacity: 0.8,
    marginBottom: moderateScale(16),
    textAlign: 'center',
  },
  profileImg: {
    height: 34,
    width: 34,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    marginHorizontal: moderateScale(8),
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dashboardTxt: {
    marginLeft: moderateScale(10),
    ...FONTS.txtStyleFuturaSemiBold(22, COLORS.primary),
  },
  filterContainer: {
    width: scale(119),
    height: verticalScale(30),
    borderWidth: scale(1),
    borderRadius: scale(4),
    borderColor: COLORS.primary,
  },
  overViewContentContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(14),
    justifyContent: 'space-between',
    marginTop: moderateScale(10),
  },
  overViewContainer: {
    width: width > 400 ? scale(150) : scale(140),
    height: verticalScale(115),
    borderRadius: scale(16),
    borderWidth: scale(1),
    justifyContent: 'space-evenly',
    padding: moderateScale(10),
  },
  iconContainer: {
    width: scale(24),
    height: verticalScale(24),
    borderRadius: scale(30),
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartContainer: {
    // width: scale(342),
    // height: verticalScale(229),
    borderWidth: scale(0.53),
    borderRadius: scale(10.6),
    borderColor: COLORS.gray_5,
    padding: moderateScale(10),
    marginVertical: moderateScale(15),
    backgroundColor: COLORS.white,
    shadowColor: COLORS.gray_2,
    shadowOffset: { width: 0, height: scale(2) },
    shadowOpacity: 0.1,
    shadowRadius: scale(2),
    elevation: 4,
  },
  chartTitle: {
    marginLeft: moderateScale(15),
    marginTop: moderateScale(10),
    ...FONTS.txtStyleFuturaSemiBold(10.6, COLORS.black_2),
  },
  detailsContainer: {
    flexDirection: 'row',
    gap: moderateScale(10),
    justifyContent: 'center',
  },
  yearIndicator: {
    width: scale(5.5),
    height: verticalScale(5.5),
    borderRadius: scale(0.69),
  },
  detailsContainer_1: {
    flexDirection: 'row',
    gap: moderateScale(10),
    justifyContent: 'center',
  },
  modalContainer: {
    // alignItems: 'center',
    borderRadius: 5,
  },
  modalTitle: {
    ...FONTS.txtStyleFuturaSemiBold(16, COLORS.black_2),
    marginBottom: moderateScale(10),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  spacer15: { marginBottom: moderateScale(15) },
  dateHeading: { marginBottom: 10 },
  dateBorder: {
    padding: 10,
    borderRadius: 5,
    borderWidth: 0.5,
    borderColor: COLORS.gray_2,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  searchButton: { marginTop: 15 },
  emptyListContainer: {
    alignItems: 'center',
    gap: scale(24),
    paddingVertical: moderateScale(30),
  },
  noFarmerText: FONTS.txtStyleFuturaSemiBold(18, COLORS.black_1),
  buttonContainer_1: { height: 40, marginTop: moderateScale(25) },
  serviceDetailsButton: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: moderateScale(14),
    paddingVertical: moderateScale(14),
    alignItems: 'center',
    marginHorizontal: moderateScale(20),
    marginBottom: moderateScale(6),
  },
  serviceDetailsButtonText: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.primary),
  },
  addressSheetModalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  addressSheetBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#00000073',
  },
  addressSheetPanel: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: moderateScale(18),
    borderTopRightRadius: moderateScale(18),
    minHeight: verticalScale(330),
    paddingTop: verticalScale(8),
  },
  addressSheetDismissArea: {
    paddingHorizontal: scale(36),
  },
  addressSheetHandle: {
    width: scale(42),
    height: verticalScale(4),
    borderRadius: verticalScale(2),
    backgroundColor: COLORS.borderGrey2,
    alignSelf: 'center',
    marginBottom: verticalScale(10),
  },
  addressSheetContent: {
    backgroundColor: COLORS.white,
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(20),
  },
  addressSheetHeader: {
    marginBottom: verticalScale(4),
  },
  addressSheetTitle: {
    fontWeight: 600,
    letterSpacing: -0.5,
  },
  addressSheetSubtitle: {
    marginTop: verticalScale(4),
    lineHeight: verticalScale(17),
    letterSpacing: -0.3,
  },
  addressSheetLoader: {
    height: verticalScale(158),
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressSheetList: {
    flexGrow: 0,
    marginTop: verticalScale(14),
    marginBottom: verticalScale(16),
  },
  addressSheetListContent: {
    paddingRight: scale(28),
  },
  sheetAddressCard: {
    width: ADDRESS_SHEET_CARD_WIDTH,
    minHeight: verticalScale(158),
    borderRadius: moderateScale(14),
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey3,
    backgroundColor: COLORS.white,
    padding: moderateScale(14),
  },
  sheetAddressCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#F4FCFF',
  },
  sheetAddressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sheetLocationIconWrap: {
    width: scale(22),
    height: scale(22),
    borderRadius: scale(11),
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetAddressTitle: {
    marginLeft: scale(8),
    color: COLORS.black1,
    fontWeight: 500,
  },
  sheetAddressText: {
    marginTop: verticalScale(12),
    lineHeight: verticalScale(18),
    letterSpacing: -0.3,
  },
  sheetAddressPhone: {
    marginTop: 'auto',
    paddingTop: verticalScale(10),
  },
  sheetAddAddressCard: {
    width: ADDRESS_SHEET_CARD_WIDTH,
    minHeight: verticalScale(158),
    borderRadius: moderateScale(14),
    borderWidth: 0.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(18),
  },
  sheetAddAddressIcon: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(10),
  },
  sheetAddAddressText: {
    textAlign: 'center',
    lineHeight: verticalScale(17),
  },
  addressSheetSeparator: {
    width: ADDRESS_SHEET_SEPARATOR_WIDTH,
  },
  savedAddressPageButton: {
    borderRadius: scale(14),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 20,
    marginTop: 'auto',
  },
  locationSettingsBackdrop: {
    flex: 1,
    backgroundColor: '#00000066',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(24),
  },
  locationSettingsCard: {
    width: '100%',
    borderRadius: moderateScale(18),
    backgroundColor: COLORS.white,
    paddingHorizontal: scale(18),
    paddingTop: verticalScale(22),
    paddingBottom: verticalScale(16),
    alignItems: 'center',
  },
  locationSettingsIconWrap: {
    width: scale(52),
    height: scale(52),
    borderRadius: scale(26),
    backgroundColor: '#F4FCFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(12),
  },
  locationSettingsTitle: {
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  locationSettingsMessage: {
    marginTop: verticalScale(8),
    marginBottom: verticalScale(18),
    textAlign: 'center',
    lineHeight: verticalScale(18),
    letterSpacing: -0.3,
  },
  locationSettingsPrimaryButton: {
    borderRadius: scale(14),
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
  },
  locationSettingsSecondaryButton: {
    marginTop: verticalScale(12),
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(12),
  },
});
