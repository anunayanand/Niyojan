import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import {
  getStoredAccessToken,
  getStoredRefreshToken,
  storeTokens,
  clearStoredTokens,
  apiRequest,
} from '../services/api';
import { ProfileMediaService } from '../services/profileMediaService';
import { clearLocalDatabaseCache } from '../database/sqlite';
import { IAdmin } from '../types';

const ADMIN_NAME_LOCAL_KEY = 'niyojan_admin_name_local';

interface AuthState {
  admin: IAdmin | null;
  avatarUri: string | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  setupAdmin: (name: string, email: string, password: string) => Promise<void>;
  loginWithPin: (pin: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  updateProfile: (admin: IAdmin) => void;
  updateName: (name: string) => Promise<void>;
  loadAvatar: () => Promise<void>;
  updateAvatar: (sourceUri: string) => Promise<string>;
  removeAvatar: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  admin: null,
  avatarUri: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,

  loadAvatar: async () => {
    const uri = await ProfileMediaService.getAvatarUri();
    set({ avatarUri: uri });
  },

  updateAvatar: async (sourceUri: string) => {
    const savedUri = await ProfileMediaService.saveAvatarFromUri(sourceUri);
    set({ avatarUri: savedUri });
    return savedUri;
  },

  removeAvatar: async () => {
    await ProfileMediaService.removeAvatar();
    set({ avatarUri: null });
  },

  updateName: async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) throw new Error('Name cannot be empty');

    try {
      const res = await apiRequest<{ success: boolean; data: IAdmin }>('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name: trimmed }),
      });
      if (res.success && res.data) {
        await SecureStore.setItemAsync(ADMIN_NAME_LOCAL_KEY, res.data.name).catch(() => {});
        set({ admin: res.data });
        return;
      }
    } catch (err: any) {
      // If offline, still persist locally so UI updates immediately
      const msg = err?.message || '';
      if (!msg.includes('Cannot connect to server') && !msg.includes('Network')) {
        throw err;
      }
    }

    await SecureStore.setItemAsync(ADMIN_NAME_LOCAL_KEY, trimmed).catch(() => {});
    const current = get().admin;
    if (current) {
      set({ admin: { ...current, name: trimmed } });
    }
  },

  checkAuth: async () => {
    try {
      const [token, savedAvatar] = await Promise.all([
        getStoredAccessToken(),
        ProfileMediaService.getAvatarUri(),
      ]);
      if (savedAvatar) {
        set({ avatarUri: savedAvatar });
      }

      if (!token) {
        set({ admin: null, accessToken: null, isAuthenticated: false, isLoading: false });
        return;
      }

      set({ accessToken: token, isAuthenticated: true });

      try {
        const res = await apiRequest<{ success: boolean; data: IAdmin }>('/auth/me');
        if (res.success && res.data) {
          set({
            admin: res.data,
            accessToken: token,
            isAuthenticated: true,
            isLoading: false,
          });
          return;
        }
      } catch (authErr: any) {
        const msg = authErr?.message || '';
        if (msg.includes('401') || msg.includes('expired') || msg.includes('Authentication required') || msg.includes('UNAUTHORIZED')) {
          await clearStoredTokens();
          set({ admin: null, accessToken: null, isAuthenticated: false, isLoading: false });
          return;
        }
        const localName = await SecureStore.getItemAsync(ADMIN_NAME_LOCAL_KEY).catch(() => null);
        if (localName && !get().admin) {
          set({
            admin: {
              id: 'local',
              name: localName,
              email: process.env.EXPO_PUBLIC_AUTHORIZED_ADMIN_EMAIL || 'anunay3882@gmail.com',
              role: 'admin',
              isActive: true,
              createdAt: new Date().toISOString(),
            },
          });
        }
        console.log('[Auth] App offline or server unavailable; preserving authenticated state.');
      }

      set({ isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  login: async (email: string, password: string) => {
    const res = await apiRequest<{
      success: boolean;
      data: {
        accessToken: string;
        refreshToken: string;
        admin: IAdmin;
      };
    }>('/auth/login', {
      method: 'POST',
      requiresAuth: false,
      body: JSON.stringify({ email, password }),
    });

    if (res.success && res.data) {
      await storeTokens(res.data.accessToken, res.data.refreshToken);
      set({
        admin: res.data.admin,
        accessToken: res.data.accessToken,
        isAuthenticated: true,
        isLoading: false,
      });
    } else {
      throw new Error('Authentication response was not successful.');
    }
  },

  setupAdmin: async (name: string, email: string, password: string) => {
    const res = await apiRequest<{
      success: boolean;
      data: {
        accessToken: string;
        refreshToken: string;
        admin: IAdmin;
      };
    }>('/auth/setup', {
      method: 'POST',
      requiresAuth: false,
      body: JSON.stringify({ name, email, password }),
    });

    if (res.success && res.data) {
      await storeTokens(res.data.accessToken, res.data.refreshToken);
      set({
        admin: res.data.admin,
        accessToken: res.data.accessToken,
        isAuthenticated: true,
        isLoading: false,
      });
    } else {
      throw new Error('Failed to create administrator account.');
    }
  },

  loginWithPin: async (pin: string) => {
    const res = await apiRequest<{
      success: boolean;
      data: {
        accessToken: string;
        refreshToken: string;
        admin: IAdmin;
      };
    }>('/auth/login-pin', {
      method: 'POST',
      requiresAuth: false,
      body: JSON.stringify({ pin }),
    });

    if (res.success && res.data) {
      await storeTokens(res.data.accessToken, res.data.refreshToken);
      set({
        admin: res.data.admin,
        accessToken: res.data.accessToken,
        isAuthenticated: true,
        isLoading: false,
      });
    } else {
      throw new Error('Authentication response was not successful.');
    }
  },

  logout: async () => {
    try {
      const refreshToken = await getStoredRefreshToken();
      if (refreshToken) {
        await apiRequest('/auth/logout', {
          method: 'POST',
          body: JSON.stringify({ refreshToken }),
        }).catch(() => {});
      }
    } finally {
      await clearStoredTokens();
      await clearLocalDatabaseCache();
      set({ admin: null, accessToken: null, isAuthenticated: false, isLoading: false });
    }
  },

  updateProfile: (admin: IAdmin) => {
    set({ admin });
  },
}));
