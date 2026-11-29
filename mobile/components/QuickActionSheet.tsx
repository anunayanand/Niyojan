import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  UserPlus,
  CalendarCheck,
  ArrowUpRight,
  ArrowDownLeft,
  Receipt,
  X,
  ChevronRight,
} from 'lucide-react-native';
import { THEME } from '../src/constants/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface QuickActionSheetProps {
  visible: boolean;
  onClose: () => void;
}

export const QuickActionSheet: React.FC<QuickActionSheetProps> = ({
  visible,
  onClose,
}) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const actions = [
    {
      title: 'Add New Worker',
      subtitle: 'Register a worker and set daily wages',
      icon: <UserPlus size={20} color={THEME.colors.primaryBlue} />,
      iconBg: THEME.colors.lightBlue,
      route: '/workers/add',
    },
    {
      title: 'Mark Attendance',
      subtitle: 'Record present, half-day, or absent status',
      icon: <CalendarCheck size={20} color={THEME.colors.success} />,
      iconBg: THEME.colors.successBg,
      route: '/attendance/mark',
    },
    {
      title: 'Record Worker Payment',
      subtitle: 'Pay salary, advance, or wage settlement',
      icon: <ArrowUpRight size={20} color={THEME.colors.primaryNavy} />,
      iconBg: THEME.colors.softBlueSurface,
      route: '/finance/record-payment',
    },
    {
      title: 'Record Company Receipt',
      subtitle: 'Log installment or advance from company',
      icon: <ArrowDownLeft size={20} color={THEME.colors.success} />,
      iconBg: THEME.colors.successBg,
      route: '/finance/record-receipt',
    },
    {
      title: 'Add Business Expense',
      subtitle: 'Track operational and site expenses',
      icon: <Receipt size={20} color={THEME.colors.warning} />,
      iconBg: THEME.colors.warningBg,
      route: '/finance/add-expense',
    },
  ];

  const handleAction = (route: string) => {
    onClose();
    setTimeout(() => {
      router.push(route as any);
    }, 150);
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.sheetContainer,
                { paddingBottom: Math.max(insets.bottom, 16) + 12 },
              ]}
            >
              <View style={styles.handleBar} />

              <View style={styles.sheetHeader}>
                <View>
                  <Text style={styles.sheetTitle}>Quick Actions</Text>
                  <Text style={styles.sheetSubtitle}>Choose an action to perform</Text>
                </View>
                <TouchableOpacity
                  onPress={onClose}
                  style={styles.closeButton}
                  activeOpacity={0.7}
                >
                  <X size={18} color={THEME.colors.secondaryText} />
                </TouchableOpacity>
              </View>

              <View style={styles.actionList}>
                {actions.map((act, idx) => (
                  <Pressable
                    key={idx}
                    style={({ pressed }) => [
                      styles.actionRow,
                      pressed && styles.actionRowPressed,
                    ]}
                    onPress={() => handleAction(act.route)}
                  >
                    <View style={[styles.iconWrap, { backgroundColor: act.iconBg }]}>
                      {act.icon}
                    </View>
                    <View style={styles.actionTextCol}>
                      <Text style={styles.actionTitle}>{act.title}</Text>
                      <Text style={styles.actionSub}>{act.subtitle}</Text>
                    </View>
                    <ChevronRight size={18} color="#94A3B8" />
                  </Pressable>
                ))}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(23, 32, 51, 0.45)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: THEME.colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    ...THEME.shadows.floating,
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E2E8F0',
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
  },
  sheetSubtitle: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionList: {
    gap: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  actionRowPressed: {
    backgroundColor: THEME.colors.lightBlue,
    borderColor: '#D8E5FB',
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  actionTextCol: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
  },
  actionSub: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
});
