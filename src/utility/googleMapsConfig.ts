import { GOOGLE_API_KEY } from '@env';

export const getGoogleMapsApiKey = async (): Promise<string> => {
  const apiKey = String(GOOGLE_API_KEY ?? '').trim();

  if (!apiKey) {
    throw new Error('Missing GOOGLE_API_KEY in .env');
  }

  return apiKey;
};
