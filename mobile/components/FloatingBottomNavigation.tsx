import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  LayoutDashboard,
  Users,
  Plus,
  IndianRupee,
  User,
} from 'lucide-react-native';
import { THEME } from '../src/constants/theme';
import { QuickActionSheet } from './QuickActionSheet';

interface FloatingBottomNavigationProps {
  state: any;
  descriptors?: any;
  navigation?: any;
  emitter?: any;
  navigateToTab?: (routeKey: string) => void;
  insets?: any;
}

export const FloatingBottomNavigation: React.FC<FloatingBottomNavigationProps> = ({
  state,
  navigation,
  emitter,
  navigateToTab,
}) => {
  const insets = useSafeAreaInsets();
  const [showQuickActions, setShowQuickActions] = useState(false);

  const currentRouteName = state?.routes?.[state?.index]?.name;

  const navigateTo = (routeName: string) => {
    const route = state?.routes?.find((r: any) => r.name === routeName);
    if (!route) {
      if (navigation?.navigate) {
        navigation.navigate(routeName);
      }
      return;
    }

    const emitFn = emitter?.emit || navigation?.emit;
    const event = emitFn
      ? emitFn({
          type: 'tabPress',
          target: route.key,
          canPreventDefault: true,
        })
      : { defaultPrevented: false };

    if (!event?.defaultPrevented) {
      if (navigateToTab) {
        navigateToTab(route.key);
      } else if (navigation?.navigate) {
        navigation.navigate(route.name);
      }
    }
  };

  const isHomeActive = currentRouteName === 'index';
  const isWorkersActive = currentRouteName === 'workers/index';
  const isFinanceActive = currentRouteName === 'finance/index';
  const isProfileActive = currentRouteName === 'reports/index';

  // Bottom positioning accounting for Android/iOS system navigation bar
  const bottomOffset = Math.max(insets.bottom, 12);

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
            onPress={() => navigateTo('index')}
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
            onPress={() => navigateTo('workers/index')}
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
            onPress={() => navigateTo('finance/index')}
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
            onPress={() => navigateTo('reports/index')}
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

        {/* Center Raised FAB (Signature reference 1) */}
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
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E8EDF5',
    ...THEME.shadows.floating,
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
    top: -20,
    alignSelf: 'center',
    zIndex: 1000,
  },
  fabNotchBackground: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: THEME.colors.mainBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerFab: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: THEME.colors.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    ...THEME.shadows.fab,
  },
});
