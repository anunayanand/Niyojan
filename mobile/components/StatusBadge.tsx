import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME } from '../src/constants/theme';

export type StatusBadgeVariant =
  | 'present'
  | 'half_day'
  | 'absent'
  | 'paid'
  | 'pending'
  | 'partial'
  | 'active'
  | 'inactive'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral';

interface StatusBadgeProps {
  status: StatusBadgeVariant | string;
  label?: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  size = 'md',
}) => {
  const normalized = (status || '').toLowerCase().replace(/[\s-]/g, '_');

  const getStyleConfig = () => {
    switch (normalized) {
      case 'present':
      case 'paid':
      case 'active':
      case 'finalized':
      case 'success':
        return {
          bg: THEME.colors.successBg,
          text: THEME.colors.success,
          dot: THEME.colors.success,
          defaultLabel: normalized === 'present' ? 'Present' : normalized === 'paid' ? 'Paid' : 'Active',
        };
      case 'half_day':
      case 'pending':
      case 'partial':
      case 'partially_paid':
      case 'warning':
        return {
          bg: THEME.colors.warningBg,
          text: THEME.colors.warning,
          dot: THEME.colors.warning,
          defaultLabel: normalized === 'half_day' ? 'Half Day' : 'Pending',
        };
      case 'absent':
      case 'overdue':
      case 'danger':
      case 'error':
        return {
          bg: THEME.colors.dangerBg,
          text: THEME.colors.danger,
          dot: THEME.colors.danger,
          defaultLabel: normalized === 'absent' ? 'Absent' : 'Overdue',
        };
      case 'inactive':
      case 'draft':
      case 'neutral':
        return {
          bg: '#F1F5F9',
          text: '#64748B',
          dot: '#94A3B8',
          defaultLabel: normalized === 'inactive' ? 'Inactive' : 'Draft',
        };
      default:
        return {
          bg: THEME.colors.lightBlue,
          text: THEME.colors.primaryBlue,
          dot: THEME.colors.primaryBlue,
          defaultLabel: status,
        };
    }
  };

  const config = getStyleConfig();
  const displayLabel = label || config.defaultLabel;

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: config.bg },
        size === 'sm' ? styles.badgeSm : styles.badgeMd,
      ]}
    >
      <View style={[styles.dot, { backgroundColor: config.dot }]} />
      <Text
        style={[
          styles.text,
          { color: config.text },
          size === 'sm' ? styles.textSm : styles.textMd,
        ]}
      >
        {displayLabel}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: THEME.radius.full,
  },
  badgeSm: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  badgeMd: {
    paddingHorizontal: 9,
    paddingVertical: 3.5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  text: {
    fontWeight: '700',
  },
  textSm: {
    fontSize: 10,
  },
  textMd: {
    fontSize: 11,
  },
});
