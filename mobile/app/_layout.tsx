import React, { useState, useEffect } from 'react';
import { AppState, AppStateStatus, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider, focusManager } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useSecurityStore } from '../src/store/securityStore';
import { useAuthStore } from '../src/store/authStore';
import { OpeningAnimationScreen } from '../components/OpeningAnimationScreen';
import { FloatingBottomNavigation } from '../components/FloatingBottomNavigation';
import { SyncService } from '../src/services/syncService';
import { invalidateOperationalQueries } from '../src/utils/queryInvalidation';
import '../global.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 0,
      refetchOnMount: 'always',
    },
  },
});

function NavigationGuard() {
  const router = useRouter();
  const segments = useSegments();
  const {
    securityState,
    isLocked,
    initializeSecurity,
    handleAppBackground,
    handleAppResume,
  } = useSecurityStore();
  const { isAuthenticated, isLoading: isAuthLoading, checkAuth } = useAuthStore();

  const [hasCompletedOpeningAnimation, setHasCompletedOpeningAnimation] = useState(false);

  // 1. Initial auth check on mount
  useEffect(() => {
    checkAuth();
  }, []);

  // 2. AppState Lifecycle Listener for Automatic App Locking
  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      async (nextAppState: AppStateStatus) => {
        if (nextAppState === 'background' || nextAppState === 'inactive') {
          focusManager.setFocused(false);
          handleAppBackground();
        } else if (nextAppState === 'active') {
          focusManager.setFocused(true);
          const didLock = await handleAppResume();
          if (didLock && hasCompletedOpeningAnimation) {
            router.replace('/(auth)/app-lock');
          }
        }
      }
    );

    return () => subscription.remove();
  }, [hasCompletedOpeningAnimation]);

  // 3. Initialize Security state when auth check completes
  useEffect(() => {
    if (!isAuthLoading) {
      initializeSecurity(isAuthenticated);
    }
  }, [isAuthLoading, isAuthenticated]);

  // 4. Periodic Background Sync when unlocked & authenticated
  useEffect(() => {
    if (!isLocked && securityState === 'AUTHENTICATED') {
      SyncService.syncPendingQueue()
        .then((res) => {
          if (res?.synced > 0) invalidateOperationalQueries(queryClient);
        })
        .catch(() => {});
      const interval = setInterval(() => {
        SyncService.syncPendingQueue()
          .then((res) => {
            if (res?.synced > 0) invalidateOperationalQueries(queryClient);
          })
          .catch(() => {});
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [isLocked, securityState]);

  // 5. Central Route Guard
  useEffect(() => {
    if (!hasCompletedOpeningAnimation || isAuthLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const currentAuthScreen = segments[1];

    switch (securityState) {
      case 'UNAUTHENTICATED':
        if (
          currentAuthScreen !== 'login' &&
          currentAuthScreen !== 'forgot-password' &&
          String(currentAuthScreen) !== 'setup'
        ) {
          router.replace('/(auth)/login');
        }
        break;

      case 'PIN_SETUP_REQUIRED':
        if (currentAuthScreen !== 'pin-setup') {
          router.replace('/(auth)/pin-setup');
        }
        break;

      case 'PIN_UNLOCK_REQUIRED':
        if (currentAuthScreen !== 'app-lock' && currentAuthScreen !== 'pin-recovery') {
          router.replace('/(auth)/app-lock');
        }
        break;

      case 'PIN_RECOVERY':
        if (currentAuthScreen !== 'pin-recovery' && currentAuthScreen !== 'login') {
          router.replace('/(auth)/pin-recovery');
        }
        break;

      case 'AUTHENTICATED':
        if (inAuthGroup) {
          router.replace('/(tabs)');
        }
        break;

      default:
        break;
    }
  }, [
    hasCompletedOpeningAnimation,
    isAuthLoading,
    securityState,
    segments,
  ]);

  const handleOpeningFinished = () => {
    setHasCompletedOpeningAnimation(true);
  };

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="settings/index"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="settings/change-password"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="workers/add"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="workers/[id]"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="workers/statement"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="attendance/mark"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="finance/record-payment"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="finance/record-receipt"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="finance/billing-detail"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="finance/expenses"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="finance/add-expense"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="reports/export"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="reports/import"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="notes/index"
          options={{ presentation: 'card', headerShown: false }}
        />
      </Stack>

      {/* Global Floating Bottom Navigation on main tab screens only */}
      {hasCompletedOpeningAnimation &&
      securityState === 'AUTHENTICATED' &&
      segments[0] === '(tabs)' ? (
        <FloatingBottomNavigation />
      ) : null}

      {/* Opening Animation Overlay */}
      {!hasCompletedOpeningAnimation ? (
        <OpeningAnimationScreen onAnimationComplete={handleOpeningFinished} />
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <NavigationGuard />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
