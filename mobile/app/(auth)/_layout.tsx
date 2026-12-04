import React from 'react';
import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="login" options={{ gestureEnabled: false }} />
      <Stack.Screen name="setup" options={{ gestureEnabled: false }} />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="pin-setup" options={{ gestureEnabled: false }} />
      <Stack.Screen name="app-lock" options={{ gestureEnabled: false }} />
      <Stack.Screen name="pin-recovery" />
    </Stack>
  );
}
