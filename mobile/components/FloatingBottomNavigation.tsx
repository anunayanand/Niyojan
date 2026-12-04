import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, usePathname, useSegments } from 'expo-router';
import {
  LayoutDashboard,
  Users,
  Plus,
  IndianRupee,
  User,
} from 'lucide-react-native';
import { THEME } from '../src/constants/theme';
import { QuickActionSheet } from './QuickActionSheet';

export const FloatingBottomNavigation: React.FC = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const segments = useSegments();
  const [showQuickActions, setShowQuickActions] = useState(false);

  const navigateTo = (targetPath: '/(tabs)' | '/(tabs)/workers' | '/(tabs)/finance' | '/(tabs)/reports') => {
    router.replace(targetPath as any);
  };

  const isWorkersActive = pathname.includes('/workers') || pathname.includes('/attendance');
  const isFinanceActive = pathname.includes('/finance');
  const isProfileActive = pathname.includes('/reports') || pathname.includes('/settings');
  const isHomeActive =
    !isWorkersActive &&
    !isFinanceActive &&
    !isProfileActive &&
    (pathname === '/' || segments[0] === '(tabs)');

  // Lifted bottom positioning so the bar clearly floats above the system navigation bar
  const bottomOffset = Math.max(insets.bottom, 14) + 16;

  return (
    <>
      <View
        pointerEvents="box-none"
        style={[styles.outerContainer, { bottom: bottomOffset }]}
      >
        <View style={styles.floatingBar}>
          {/* Position 1: Home */}
          <TouchableOpacity
            style={styles.tabItem}
            activeOpacity={0.7}
            onPress={() => navigateTo('/(tabs)')}
          >
            <LayoutDashboard
              size={22}
              color={isHomeActive ? THEME.colors.primaryBlue : THEME.colors.secondaryText}
            />
            <Text
              style={[
                styles.tabLabel,
                isHomeActive ? styles.tabLabelActive : styles.tabLabelInactive,
              ]}
            >
              Home
            </Text>
          </TouchableOpacity>

          {/* Position 2: Workers */}
          <TouchableOpacity
            style={styles.tabItem}
            activeOpacity={0.7}
            onPress={() => navigateTo('/(tabs)/workers')}
          >
            <Users
              size={22}
              color={isWorkersActive ? THEME.colors.primaryBlue : THEME.colors.secondaryText}
            />
            <Text
              style={[
                styles.tabLabel,
                isWorkersActive ? styles.tabLabelActive : styles.tabLabelInactive,
              ]}
            >
              Workers
            </Text>
          </TouchableOpacity>

          {/* Position 3: Placeholder space for Center FAB */}
          <View style={styles.fabSpacer} pointerEvents="none" />

          {/* Position 4: Finance */}
          <TouchableOpacity
            style={styles.tabItem}
            activeOpacity={0.7}
            onPress={() => navigateTo('/(tabs)/finance')}
          >
            <IndianRupee
              size={22}
              color={isFinanceActive ? THEME.colors.primaryBlue : THEME.colors.secondaryText}
            />
            <Text
              style={[
                styles.tabLabel,
                isFinanceActive ? styles.tabLabelActive : styles.tabLabelInactive,
              ]}
            >
              Finance
            </Text>
          </TouchableOpacity>

          {/* Position 5: Profile (Reports & Admin Settings) */}
          <TouchableOpacity
            style={styles.tabItem}
            activeOpacity={0.7}
            onPress={() => navigateTo('/(tabs)/reports')}
          >
            <User
              size={22}
              color={isProfileActive ? THEME.colors.primaryBlue : THEME.colors.secondaryText}
            />
            <Text
              style={[
                styles.tabLabel,
                isProfileActive ? styles.tabLabelActive : styles.tabLabelInactive,
              ]}
            >
              Profile
            </Text>
          </TouchableOpacity>
        </View>

        {/* Center Raised FAB */}
        <View style={styles.fabWrapper} pointerEvents="box-none">
          <View style={styles.fabNotchBackground}>
            <TouchableOpacity
              style={styles.centerFab}
              activeOpacity={0.85}
              onPress={() => setShowQuickActions(true)}
            >
              <Plus size={28} color={THEME.colors.white} strokeWidth={2.8} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Quick Action Sheet Modal */}
      <QuickActionSheet
        visible={showQuickActions}
        onClose={() => setShowQuickActions(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 999,
  },
  floatingBar: {
    width: '100%',
    height: 64,
    backgroundColor: THEME.colors.white,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E8EDF5',
    shadowColor: '#173B70',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 22,
    elevation: 12,
  },
  tabItem: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  tabLabel: {
    fontSize: 10,
    marginTop: 3,
    fontWeight: '600',
  },
  tabLabelActive: {
    color: THEME.colors.primaryBlue,
    fontWeight: '700',
  },
  tabLabelInactive: {
    color: THEME.colors.secondaryText,
  },
  fabSpacer: {
    width: 60,
  },
  fabWrapper: {
    position: 'absolute',
    top: -22,
    alignSelf: 'center',
    zIndex: 1000,
  },
  fabNotchBackground: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#F7F9FD',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 5,
  },
  centerFab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: THEME.colors.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 10,
  },
});
