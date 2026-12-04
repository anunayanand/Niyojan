import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const ACCESS_TOKEN_KEY = 'niyojan_access_token';
const REFRESH_TOKEN_KEY = 'niyojan_refresh_token';
const CUSTOM_API_URL_KEY = 'niyojan_custom_api_url';

let cachedAccessToken: string | null = null;
let cachedRefreshToken: string | null = null;
let customTokenProvider: (() => Promise<string | null>) | null = null;

export function setAuthTokenProvider(provider: (() => Promise<string | null>) | null) {
  customTokenProvider = provider;
}

export async function getStoredAccessToken(): Promise<string | null> {
  if (customTokenProvider) {
    try {
      const providerToken = await customTokenProvider();
      if (providerToken) return providerToken;
    } catch {
      // Fall through to SecureStore
    }
  }
  if (cachedAccessToken) return cachedAccessToken;
  try {
    const token = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
    cachedAccessToken = token;
    return token;
  } catch {
    return null;
  }
}

export async function getStoredRefreshToken(): Promise<string | null> {
  if (cachedRefreshToken) return cachedRefreshToken;
  try {
    const token = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    cachedRefreshToken = token;
    return token;
  } catch {
    return null;
  }
}

export async function storeTokens(accessToken: string, refreshToken: string): Promise<void> {
  cachedAccessToken = accessToken;
  cachedRefreshToken = refreshToken;
  try {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
  } catch (err) {
    console.error('Failed to store tokens in SecureStore', err);
  }
}

export async function clearStoredTokens(): Promise<void> {
  cachedAccessToken = null;
  cachedRefreshToken = null;
  try {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  } catch (err) {
    console.error('Failed to clear tokens from SecureStore', err);
  }
}

export async function getCustomApiUrl(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(CUSTOM_API_URL_KEY);
  } catch {
    return null;
  }
}

export async function setCustomApiUrl(url: string): Promise<void> {
  try {
    if (!url || !url.trim()) {
      await SecureStore.deleteItemAsync(CUSTOM_API_URL_KEY);
    } else {
      await SecureStore.setItemAsync(CUSTOM_API_URL_KEY, url.trim());
    }
  } catch (err) {
    console.error('Failed to store custom API URL', err);
  }
}

export function resolveDefaultApiUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // When running via Expo Go or Dev Client on Android/iOS, extract PC host IP automatically
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    if (ip && ip !== 'localhost' && ip !== '127.0.0.1') {
      return `http://${ip}:5000/api/v1`;
    }
  }

  // Android standard emulator fallback
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api/v1';
  }

  return 'http://localhost:5000/api/v1';
}

export async function getActiveApiBaseUrl(): Promise<string> {
  const custom = await getCustomApiUrl();
  if (custom && custom.trim()) {
    return custom.trim().replace(/\/+$/, '');
  }
  return resolveDefaultApiUrl();
}

export async function testServerHealth(customUrl?: string): Promise<{ ok: boolean; message: string; dbConnected?: boolean }> {
  try {
    const baseUrl = customUrl || (await getActiveApiBaseUrl());
    // Strip trailing /api/v1 if needed to hit /health
    const rootUrl = baseUrl.replace(/\/api\/v1\/?$/, '');
    const healthUrl = `${rootUrl}/health`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(healthUrl, { signal: controller.signal });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (data.database === 'connected') {
        return { ok: true, message: 'Backend & Database online!', dbConnected: true };
      } else {
        return {
          ok: false,
          message: 'Server reachable, but MongoDB not connected. Check backend/.env',
          dbConnected: false,
        };
      }
    }
    return { ok: false, message: `Server returned status ${res.status}` };
  } catch (err: any) {
    return {
      ok: false,
      message: err.name === 'AbortError' ? 'Connection timed out' : 'Cannot reach backend. Check IP & port.',
    };
  }
}

interface FetchOptions extends RequestInit {
  requiresAuth?: boolean;
}

export async function apiRequest<T = any>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { requiresAuth = true, headers = {}, ...rest } = options;
  const baseUrl = await getActiveApiBaseUrl();
  const url = `${baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (requiresAuth) {
    const token = await getStoredAccessToken();
    if (token) {
      requestHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: requestHeaders,
    });
  } catch (err: any) {
    console.error(`[API Network Error] ${url}:`, err);
    throw new Error(
      `Cannot connect to server at ${baseUrl}. Ensure backend is running and your phone is on the same network.`
    );
  }

  // Handle Token Refresh on 401
  if (response.status === 401 && requiresAuth) {
    const refreshToken = await getStoredRefreshToken();
    if (refreshToken) {
      try {
        const refreshRes = await fetch(`${baseUrl}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });

        if (refreshRes.ok) {
          const refreshData = await refreshRes.json();
          if (refreshData.success && refreshData.data?.accessToken) {
            await storeTokens(refreshData.data.accessToken, refreshData.data.refreshToken);
            requestHeaders['Authorization'] = `Bearer ${refreshData.data.accessToken}`;
            response = await fetch(url, {
              ...rest,
              headers: requestHeaders,
            });
          }
        } else {
          await clearStoredTokens();
        }
      } catch {
        await clearStoredTokens();
      }
    }
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || `Request failed with status ${response.status}`);
    }
    return data;
  }

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return (await response.text()) as unknown as T;
}

export const API_BASE_URL = resolveDefaultApiUrl();
