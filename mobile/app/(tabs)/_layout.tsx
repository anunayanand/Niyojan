import React from 'react';
import { Tabs } from 'expo-router';
import { FloatingBottomNavigation } from '../../components/FloatingBottomNavigation';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingBottomNavigation {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="workers/index" options={{ title: 'Workers' }} />
      <Tabs.Screen name="attendance/index" options={{ title: 'Attendance' }} />
      <Tabs.Screen name="finance/index" options={{ title: 'Finance' }} />
      <Tabs.Screen name="reports/index" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
