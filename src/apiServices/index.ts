import { BASE_API_URL } from '@env';
// import crashlytics from '@react-native-firebase/crashlytics';
import axios from 'axios';
import { getStorageValue, setStorageValue } from '../utility/asyncstorage';
import { STORAGE_KEYS } from '../constants/storage';
import { API_END_POINTS } from './apiEndpoint';

let isRefreshingToken = false;

type RefreshQueueItem = {
  resolve: (token: string) => void;
  reject: (error: any) => void;
};

const refreshQueue: RefreshQueueItem[] = [];

const processRefreshQueue = (error: any, token = '') => {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
      return;
    }

    resolve(token);
  });
  refreshQueue.length = 0;
};

const persistRefreshedSession = async (responseData: any) => {
  const accessToken = responseData?.accessToken ?? '';
  const refreshToken = responseData?.refreshToken ?? '';

  if (accessToken) {
    await setStorageValue(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  }

  if (refreshToken) {
    await setStorageValue(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  }

  if (responseData?.userId !== undefined && responseData?.userId !== null) {
    await setStorageValue(STORAGE_KEYS.USER_ID, String(responseData.userId));
  }

  if (
    responseData?.userId !== undefined ||
    responseData?.name !== undefined ||
    responseData?.email !== undefined ||
    responseData?.mobileNumber !== undefined
  ) {
    const userDetails = {
      email: responseData?.email,
      id: responseData?.userId,
      mobile: responseData?.mobileNumber,
      name: responseData?.name,
    };
    await setStorageValue(
      STORAGE_KEYS.USER_DETAILS,
      JSON.stringify(userDetails),
    );
  }

  return accessToken;
};

/** Shared by the REST 401 handler below and the booking socket (which needs
 * its own fresh token on reconnect — see src/components/sockets). Callers
 * racing each other get queued and resolved together, same as before. */
export const refreshAccessToken = async (
  baseURL: string = BASE_API_URL ?? '',
): Promise<string> => {
  const storedRefreshToken =
    (await getStorageValue(STORAGE_KEYS.REFRESH_TOKEN)) || '';

  if (!storedRefreshToken) {
    throw new Error('Session expired');
  }

  if (isRefreshingToken) {
    return new Promise((resolve, reject) => {
      refreshQueue.push({ resolve, reject });
    });
  }

  isRefreshingToken = true;

  try {
    const refreshResponse: any = await axios.post(
      API_END_POINTS.refreshToken,
      { refreshToken: storedRefreshToken },
      {
        baseURL,
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000,
      },
    );
    const refreshedData = refreshResponse?.data?.data ?? {};
    const newAccessToken = await persistRefreshedSession(refreshedData);

    if (!newAccessToken) {
      throw new Error('Failed to refresh token');
    }

    processRefreshQueue(null, newAccessToken);
    return newAccessToken;
  } catch (refreshError: any) {
    processRefreshQueue(refreshError);
    throw refreshError;
  } finally {
    isRefreshingToken = false;
  }
};

function APIKit(url = BASE_API_URL, isMultipart = false) {
  //console.log('Initializing APIKit with URL:', url);
  const SERVER_API = (url ?? BASE_API_URL ?? '').trim();

  if (!SERVER_API) {
    throw new Error(
      'BASE_API_URL is missing. Check your .env and restart Metro with --reset-cache.',
    );
  }

  const Kit = axios.create({
    baseURL: SERVER_API,
    timeout: 30000,
  });

  const errorHandler = async (error: any) => {
    const originalRequest = error?.config;
    const additionalInfo = {
      baseURL: error?.config?.baseURL,
      requestURL: error?.config?.url,
      status: error?.response?.status ?? null,
      payload: error?.config?.data ?? null,
    };
    // crashlytics().log(`API ERROR Info: ${JSON.stringify(additionalInfo)}`);
    // crashlytics().recordError(error);
    if (error.response) {
      console.log('API Error Info:', additionalInfo);
      console.log('API Error Response:', error.response.data);
      if (error.response.status === 401) {
        const message =
          typeof error.response.data?.message === 'string'
            ? error.response.data.message
            : 'Session expired';

        // A `skipAuth` request is deliberately unauthenticated, so a 401 from
        // it is not a stale-session signal. Refreshing would also retry it
        // with an authorization header attached — the exact thing the caller
        // opted out of — so bail out instead.
        if (
          !originalRequest ||
          originalRequest._retry ||
          originalRequest.skipAuth
        ) {
          return Promise.reject(new Error(message));
        }

        originalRequest._retry = true;

        try {
          const newAccessToken = await refreshAccessToken(SERVER_API);

          originalRequest.headers = originalRequest.headers ?? {};
          originalRequest.headers.authorization = `Bearer ${newAccessToken}`;
          return Kit(originalRequest);
        } catch {
          return Promise.reject(new Error(message));
        }
      }

      return Promise.reject(
        new Error(
          typeof error.response.data?.message === 'string'
            ? error.response.data?.message
            : JSON.stringify(error.response.data),
        ),
      );
    } else if (error.request) {
      console.log('No Response Received:', error?.request);
      return Promise.reject(new Error('No response from server'));
    } else {
      console.log('Request Error:', error?.message);
      return Promise.reject(new Error(error?.message));
    }
  };

  const getToken = async (): Promise<string> => {
    const userToken = (await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN)) || '';
    return userToken;
  };

  Kit.interceptors.request.use(async function (config: any) {
    // Endpoints that must be called WITHOUT the bearer token opt out by
    // passing `skipAuth: true` in their per-request config (see the GraphQL
    // search-suggestions call). Everything else keeps the token as before.
    if (!config.skipAuth) {
      let accessToken: string = await getToken();
      // console.log("access token:", `Bearer ${accessToken}`);
      if (accessToken) {
        config.headers.authorization = `Bearer ${accessToken}`;
      }
    }
    if (isMultipart) {
      config.headers['Content-Type'] = 'multipart/form-data';
    } else {
      config.headers['Content-Type'] = 'application/json';
    }
    // Joined the way axios itself joins them. Concatenating the two dropped
    // the separator whenever BASE_API_URL had no trailing slash, so every
    // logged command read ".../apiuser/..." and could not be replayed.
    const requestPath = String(config?.url ?? '');
    const requestUrl = /^https?:\/\//i.test(requestPath)
      ? requestPath
      : `${String(config?.baseURL ?? '').replace(
          /\/+$/,
          '',
        )}/${requestPath.replace(/^\/+/, '')}`;
    const curlCommand = `curl -X ${config?.method?.toUpperCase()} "${requestUrl}" ${
      config.headers
        ? Object.entries(config.headers)
            .map(([key, value]) => `-H "${key}: ${value}"`)
            .join(' ')
        : ''
    } ${
      config.data
        ? `-H "Content-Type: application/json" -d '${JSON.stringify(
            config.data,
          )}'`
        : ''
    }`;

    console.log('Generated cURL Command:', curlCommand);
    return config;
  });

  Kit.interceptors.response.use(
    response => response,
    error => errorHandler(error),
  );

  return Kit;
}

export default APIKit;
