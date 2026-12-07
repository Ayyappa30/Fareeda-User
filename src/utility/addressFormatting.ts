import { AddressDetailsValues } from '../components/addressDetailsBottomSheet';

export type AddressFormattingDetails = Partial<AddressDetailsValues> & {
  postalCode?: string;
};

const cleanAddressPart = (part?: string) => String(part ?? '').trim();

const normalizeAddressPart = (part?: string) =>
  cleanAddressPart(part)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const uniqueAddressParts = (parts: string[]) => {
  const seenParts = new Set<string>();

  return parts.filter(part => {
    const normalizedPart = normalizeAddressPart(part);

    if (!normalizedPart) {
      return false;
    }

    if (seenParts.has(normalizedPart)) {
      return false;
    }

    seenParts.add(normalizedPart);
    return true;
  });
};

export const joinAddressParts = (parts: Array<string | undefined>) =>
  uniqueAddressParts(parts.map(cleanAddressPart).filter(Boolean)).join(', ');

export const buildDetailedFormattedAddress = (
  values: AddressDetailsValues,
  existingDetails: AddressFormattingDetails,
) => {
  const detailedAddress =
    cleanAddressPart(existingDetails.fullAddress) ||
    cleanAddressPart(values.fullAddress);
  const apartment = cleanAddressPart(values.apartment);
  const street = cleanAddressPart(values.street);
  const building = cleanAddressPart(values.building);
  const city = cleanAddressPart(values.city || existingDetails.city);
  const country = cleanAddressPart(values.country || existingDetails.country);
  const landmark = cleanAddressPart(values.landmark);

  const fallbackAddress = joinAddressParts([
    apartment,
    street,
    building,
    city,
    existingDetails.postalCode,
    country,
    landmark,
  ]);

  if (!detailedAddress) {
    return fallbackAddress;
  }

  const leadingSourceParts = [
    existingDetails.apartment,
    existingDetails.street,
    existingDetails.building,
  ].filter(part => cleanAddressPart(part));
  const editablePrefixParts = [apartment, street, building].filter(Boolean);
  const detailedTailParts = detailedAddress
    .split(',')
    .map(cleanAddressPart)
    .filter(Boolean)
    .slice(leadingSourceParts.length)
    .map(part => {
      if (
        city &&
        existingDetails.city &&
        normalizeAddressPart(part) === normalizeAddressPart(existingDetails.city)
      ) {
        return city;
      }

      if (
        country &&
        existingDetails.country &&
        normalizeAddressPart(part) ===
          normalizeAddressPart(existingDetails.country)
      ) {
        return country;
      }

      return part;
    });

  const addressWithDetails = joinAddressParts([
    ...editablePrefixParts,
    ...detailedTailParts,
    landmark,
  ]);

  return addressWithDetails || fallbackAddress || detailedAddress;
};
