import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { THEME, formatINR } from '../src/constants/theme';
import { StatusBadge } from './StatusBadge';
import { ChevronRight } from 'lucide-react-native';

interface WorkerCardProps {
  id: string;
  name: string;
  workerId?: string;
  designationName?: string;
  dailyWagePaise?: number;
  outstandingBalancePaise?: number;
  isActive?: boolean;
  todayStatus?: 'present' | 'half_day' | 'absent' | 'not_marked' | string;
  onPress?: () => void;
}

export const WorkerCard: React.FC<WorkerCardProps> = ({
  id,
  name,
  workerId,
  designationName,
  dailyWagePaise = 0,
  outstandingBalancePaise = 0,
  isActive = true,
  todayStatus,
  onPress,
}) => {
  // Extract initials
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'W';

  const isDue = (outstandingBalancePaise || 0) > 0;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.topRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>

        <View style={styles.infoCol}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {name}
            </Text>
            {todayStatus && todayStatus !== 'not_marked' ? (
              <StatusBadge status={todayStatus} size="sm" />
            ) : null}
          </View>

          <View style={styles.metaRow}>
            {designationName ? (
              <View style={styles.designationPill}>
                <Text style={styles.designationText} numberOfLines={1}>
                  {designationName}
                </Text>
              </View>
            ) : null}

            {workerId ? (
              <Text style={styles.workerIdText}>ID: #{workerId.slice(-4)}</Text>
            ) : null}
          </View>
        </View>

        <ChevronRight size={18} color="#94A3B8" />
      </View>

      <View style={styles.divider} />

      <View style={styles.bottomRow}>
        <View style={styles.rateCol}>
          <Text style={styles.rateLabel}>Daily Wage</Text>
          <Text style={styles.rateVal}>{formatINR(dailyWagePaise)}/day</Text>
        </View>

        <View style={styles.wageCol}>
          <Text style={styles.wageLabel}>Outstanding Wage</Text>
          <Text style={[styles.wageVal, isDue ? styles.wageDue : styles.wageClear]}>
            {formatINR(outstandingBalancePaise)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.card,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    padding: 14,
    marginVertical: 5,
    ...THEME.shadows.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: THEME.colors.softBlueSurface,
    borderWidth: 1,
    borderColor: '#D8E5FB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '800',
    color: THEME.colors.primaryNavy,
  },
  infoCol: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    flex: 1,
    marginRight: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  designationPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  designationText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  workerIdText: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
  },
  divider: {
    height: 1,
    backgroundColor: THEME.colors.border,
    marginVertical: 10,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rateCol: {
    flex: 1,
  },
  rateLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
  rateVal: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    marginTop: 2,
  },
  wageCol: {
    alignItems: 'flex-end',
  },
  wageLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
  wageVal: {
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  wageDue: {
    color: THEME.colors.danger,
  },
  wageClear: {
    color: THEME.colors.success,
  },
});
