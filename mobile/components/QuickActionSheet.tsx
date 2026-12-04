import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  UserPlus,
  CalendarCheck,
  ArrowUpRight,
  ArrowDownLeft,
  Receipt,
  StickyNote,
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
      title: 'Add Worker',
      subtitle: 'Register a new worker & daily wage',
      icon: <UserPlus size={20} color={THEME.colors.primaryBlue} />,
      iconBg: THEME.colors.lightBlue,
      route: '/workers/add',
    },
    {
      title: 'Mark Attendance',
      subtitle: "Record today's attendance status",
      icon: <CalendarCheck size={20} color={THEME.colors.success} />,
      iconBg: THEME.colors.successBg,
      route: '/attendance/mark',
    },
    {
      title: 'Record Worker Payment',
      subtitle: 'Pay wages, settlements, or advance',
      icon: <ArrowUpRight size={20} color={THEME.colors.primaryNavy} />,
      iconBg: THEME.colors.softBlueSurface,
      route: '/finance/record-payment',
    },
    {
      title: 'Record Company Receipt',
      subtitle: 'Log payment received from client',
      icon: <ArrowDownLeft size={20} color={THEME.colors.success} />,
      iconBg: THEME.colors.successBg,
      route: '/finance/record-receipt',
    },
    {
      title: 'Add Expense',
      subtitle: 'Track site and operational spending',
      icon: <Receipt size={20} color={THEME.colors.warning} />,
      iconBg: THEME.colors.warningBg,
      route: '/finance/add-expense',
    },
    {
      title: 'Notes & Reminders',
      subtitle: 'Add quick notes, tasks, or reminders',
      icon: <StickyNote size={20} color={THEME.colors.primaryBlue} />,
      iconBg: THEME.colors.lightBlue,
      route: '/notes',
    },
  ];

  const handleAction = (route: string) => {
    onClose();
    setTimeout(() => {
      router.push(route as any);
    }, 150);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.modalOverlay}>
        {/* Backdrop press to dismiss */}
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        {/* Bottom Sheet Card */}
        <View
          style={[
            styles.sheetContainer,
            { paddingBottom: Math.max(insets.bottom, 16) + 14 },
          ]}
        >
          {/* Top handle pill */}
          <View style={styles.handleBar} />

          {/* Header */}
          <View style={styles.sheetHeader}>
            <View>
              <Text style={styles.sheetTitle}>Quick Actions</Text>
              <Text style={styles.sheetSubtitle}>Choose an action to perform</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={18} color={THEME.colors.secondaryText} />
            </TouchableOpacity>
          </View>

          {/* Action Cards List */}
          <View style={styles.actionList}>
            {actions.map((act, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.actionRow}
                activeOpacity={0.72}
                onPress={() => handleAction(act.route)}
              >
                <View style={[styles.iconWrap, { backgroundColor: act.iconBg }]}>
                  {act.icon}
                </View>
                <View style={styles.actionTextCol}>
                  <Text style={styles.actionTitle} numberOfLines={1}>
                    {act.title}
                  </Text>
                  <Text style={styles.actionSub} numberOfLines={1}>
                    {act.subtitle}
                  </Text>
                </View>
                <View style={styles.chevronWrap}>
                  <ChevronRight size={18} color="#94A3B8" />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(23, 32, 51, 0.45)',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  sheetContainer: {
    width: '100%',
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
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
    letterSpacing: -0.3,
  },
  sheetSubtitle: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    marginTop: 2,
    fontWeight: '500',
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
    width: '100%',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    backgroundColor: THEME.colors.white,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    ...THEME.shadows.subtle,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  actionTextCol: {
    flex: 1,
    justifyContent: 'center',
    marginRight: 8,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    marginBottom: 2,
  },
  actionSub: {
    fontSize: 12,
    color: THEME.colors.secondaryText,
    fontWeight: '500',
  },
  chevronWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
