import { create } from 'zustand';
import {
  getStoredAccessToken,
  getStoredRefreshToken,
  storeTokens,
  clearStoredTokens,
  apiRequest,
} from '../services/api';
import { IAdmin } from '../types';

interface AuthState {
  admin: IAdmin | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithPin: (pin: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  updateProfile: (admin: IAdmin) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  admin: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true, // Only true on initial app launch until checkAuth finishes

  checkAuth: async () => {
    try {
      const token = await getStoredAccessToken();
      if (!token) {
        set({ admin: null, accessToken: null, isAuthenticated: false, isLoading: false });
        return;
      }

      // Token exists in secure store -> user is authenticated immediately
      set({ accessToken: token, isAuthenticated: true });

      // Attempt to refresh profile with /auth/me in background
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
        // Only log out if explicitly 401 unauthorized (token revoked or invalid)
        const msg = authErr?.message || '';
        if (msg.includes('401') || msg.includes('expired') || msg.includes('Authentication required') || msg.includes('UNAUTHORIZED')) {
          await clearStoredTokens();
          set({ admin: null, accessToken: null, isAuthenticated: false, isLoading: false });
          return;
        }
        // If network error/offline, keep session active
        console.log('[Auth] App offline or server unavailable; preserving authenticated state.');
      }

      set({ isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  login: async (email: string, password: string) => {
    // Note: Do NOT set root isLoading: true here, as that unmounts the navigation hierarchy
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
      set({ admin: null, accessToken: null, isAuthenticated: false, isLoading: false });
    }
  },

  updateProfile: (admin: IAdmin) => {
    set({ admin });
  },
}));
