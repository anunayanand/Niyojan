import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '../src/store/authStore';
import { LoadingState } from '../components/LoadingState';
import { SyncService } from '../src/services/syncService';
import '../global.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60, // 1 minute
    },
  },
});

function RootNavigation() {
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  // Periodic offline sync attempt
  useEffect(() => {
    if (isAuthenticated) {
      SyncService.syncPendingQueue().catch(() => {});
      const interval = setInterval(() => {
        SyncService.syncPendingQueue().catch(() => {});
      }, 30000); // every 30s
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isLoading, segments]);

  if (isLoading) {
    return <LoadingState message="Initializing Niyojan..." />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="settings/index" options={{ presentation: 'card', headerShown: false }} />
      <Stack.Screen name="settings/change-password" options={{ presentation: 'card', headerShown: false }} />
      <Stack.Screen name="workers/add" options={{ presentation: 'card', headerShown: false }} />
      <Stack.Screen name="workers/[id]" options={{ presentation: 'card', headerShown: false }} />
      <Stack.Screen name="workers/statement" options={{ presentation: 'card', headerShown: false }} />
      <Stack.Screen name="attendance/mark" options={{ presentation: 'card', headerShown: false }} />
      <Stack.Screen name="finance/record-payment" options={{ presentation: 'card', headerShown: false }} />
      <Stack.Screen name="finance/record-receipt" options={{ presentation: 'card', headerShown: false }} />
      <Stack.Screen name="finance/billing-detail" options={{ presentation: 'card', headerShown: false }} />
      <Stack.Screen name="finance/expenses" options={{ presentation: 'card', headerShown: false }} />
      <Stack.Screen name="finance/add-expense" options={{ presentation: 'card', headerShown: false }} />
      <Stack.Screen name="reports/export" options={{ presentation: 'card', headerShown: false }} />
      <Stack.Screen name="reports/import" options={{ presentation: 'card', headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <RootNavigation />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
