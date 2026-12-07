import React from 'react';
import { Image, View } from 'react-native';

import BadgeBg from '../../assets/serviceDetails/badge.svg';
import BriefcaseIcon from '../../assets/serviceDetails/briefcase.svg';
import MonthlySubscribeBg from '../../assets/serviceDetails/monthlySubscripe.svg';
import StaffReviewBgSvg from '../../assets/svg/staff-review-bg.svg';
import { AppText } from '../../components';
import { styles } from './styles';
import {
  ServiceDetailsData,
  ServiceDetailsPackage,
  ServiceTopPerformer,
} from './useServiceDetails';

const staffJade = require('../../assets/serviceDetails/staff-jade.png');
const fallbackIcon = require('../../assets/fallbackImg.png');

export type CleaningCard = {
  id: string;
  categoryId: string;
  categoryName: string;
  title: string;
  description: string;
  imageUrl?: string;
  startingPrice: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  mostBooked?: boolean;
  subscription?: boolean;
};

export type PackageSection = {
  id: string;
  title: string;
  cards: CleaningCard[];
};

export const formatReviewCount = (reviewCount?: number) => {
  const count = Number(reviewCount ?? 0);

  if (count >= 1000) {
    return `${(count / 1000).toFixed(count % 1000 === 0 ? 0 : 1)}k`;
  }

  return String(count);
};

const formatSectionTitle = (value: string) =>
  value
    .trim()
    .split(' ')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const getPackagePrice = (item: ServiceDetailsPackage) =>
  Number(item.startingPrice ?? 0);

const getPackageOriginalPrice = (item: ServiceDetailsPackage) => {
  const originalPrice = Number(item.startingActualPrice ?? 0);

  return originalPrice > 0 ? originalPrice : undefined;
};

const getServicePackages = (
  packages?: ServiceDetailsPackage[],
  category?: NonNullable<ServiceDetailsData['categories']>[number],
): CleaningCard[] => {
  if (!Array.isArray(packages)) {
    return [];
  }

  return packages.map((item, index) => ({
    id: String(
      item.id ??
        item.packageId ??
        item.servicePackageId ??
        `${item.packageName ?? item.name ?? 'package'}-${index}`,
    ),
    categoryId: String(
      category?.categoryId ??
        item.categoryId ??
        category?.categoryName ??
        item.categoryName ??
        'packages',
    ),
    categoryName:
      category?.categoryName ??
      item.categoryName ??
      item.category ??
      'Packages',
    title: item.packageName ?? item.name ?? item.title ?? 'Service package',
    description:
      item.overview ??
      item.description ??
      item.shortDescription ??
      'Professional service package tailored to your needs.',
    imageUrl: item.packageImage ?? item.imageUrl ?? item.image,
    startingPrice: getPackagePrice(item),
    originalPrice: getPackageOriginalPrice(item),
    // Per-package rating comes from the API as `averageRating` (can be null).
    rating: Number(item.averageRating ?? 0),
    reviewCount: Number(item.reviewCount ?? 0),
    mostBooked: Boolean(item.isMostBooked ?? item.mostBooked),
    subscription: Boolean(
      item.hasSubscription ?? item.subscription ?? item.monthSubscription,
    ),
  }));
};

const getPackageSectionsFromCards = (
  cards: CleaningCard[],
): PackageSection[] => {
  return cards.reduce<PackageSection[]>((sections, card) => {
    const existingSection = sections.find(
      section => section.id === card.categoryId,
    );

    if (existingSection) {
      existingSection.cards.push(card);
      return sections;
    }

    return [
      ...sections,
      {
        id: card.categoryId,
        title: formatSectionTitle(card.categoryName),
        cards: [card],
      },
    ];
  }, []);
};

export const getPackageSections = (
  serviceDetails?: ServiceDetailsData | null,
): PackageSection[] => {
  const categorySections = Array.isArray(serviceDetails?.categories)
    ? serviceDetails.categories
        .filter(category => category.status !== 'INACTIVE')
        .map((category, index) => {
          const categoryId = String(
            category.categoryId ?? category.categoryName ?? `category-${index}`,
          );
          const categoryName = category.categoryName ?? 'Packages';

          return {
            id: categoryId,
            title: formatSectionTitle(categoryName),
            cards: getServicePackages(category.packages, category).map(
              card => ({
                ...card,
                categoryId,
                categoryName,
              }),
            ),
          };
        })
        .filter(section => section.cards.length > 0)
    : [];

  if (categorySections.length > 0) {
    return categorySections;
  }

  const rootPackages =
    serviceDetails?.packages ??
    serviceDetails?.servicePackages ??
    serviceDetails?.subServices;

  return getPackageSectionsFromCards(getServicePackages(rootPackages));
};

export const ReasonIcon = () => (
  <View style={styles.reasonFallbackIconWrap}>
    <Image source={fallbackIcon} style={styles.reasonFallbackIcon} />
  </View>
);

const renderStaffStars = (rating: string | number) => {
  const ratingValue = Number(rating);
  const filledStars = Number.isNaN(ratingValue)
    ? 0
    : Math.max(0, Math.min(5, Math.floor(ratingValue)));

  return Array.from({ length: 5 }, (_, index) => (
    <AppText
      key={index}
      style={index < filledStars ? styles.staffStars : styles.staffMutedStar}
    >
      {'★'}
    </AppText>
  ));
};

const formatStaffJobs = (completedJobsCount?: number) => {
  const count = Number(completedJobsCount ?? 0);
  const label = count === 1 ? 'job' : 'jobs';

  return `${count} ${label}`;
};

export const renderStaffCard = ({ item }: { item: ServiceTopPerformer }) => {
  const rating = Number(item.averageRating ?? 0);
  const imageSource = item.image ? { uri: item.image } : fallbackIcon;

  return (
    <View style={styles.staffCard}>
      <View style={styles.staffImageWrap}>
        <StaffReviewBgSvg
          width="100%"
          height="100%"
          preserveAspectRatio="none"
          style={styles.staffReviewBg}
        />
        <Image source={imageSource} style={styles.staffImage} />
      </View>
      <View style={styles.staffInfo}>
        <AppText style={styles.staffName}>{item.staffName ?? 'Staff'}</AppText>
        <View style={styles.staffRatingRow}>
          {renderStaffStars(rating)}
          <AppText style={styles.staffRating}>{rating.toFixed(1)}</AppText>
        </View>
        <View style={styles.staffJobsRow}>
          <BriefcaseIcon style={styles.staffJobsIcon} />
          <AppText style={styles.staffJobs}>
            {formatStaffJobs(item.completedJobsCount)}
          </AppText>
        </View>
      </View>
    </View>
  );
};

export const OfferBanner = () => (
  <View style={styles.offerBar}>
    <MonthlySubscribeBg
      width="100%"
      height="100%"
      preserveAspectRatio="none"
      style={styles.offerSvg}
    />
    <AppText numberOfLines={1} style={styles.offerText}>
      30% OFF - Monthly subscription
    </AppText>
    <AppText numberOfLines={1} style={styles.offerVisitsText}>
      4 | 8 - Visits/month
    </AppText>
  </View>
);

export const MostBookedBadge = () => (
  <View style={styles.badge}>
    <BadgeBg
      width="100%"
      height="100%"
      preserveAspectRatio="none"
      style={styles.badgeBg}
    />
    <View style={styles.badgeTextWrap}>
      <AppText style={styles.badgeText}>Most booked</AppText>
    </View>
  </View>
);
