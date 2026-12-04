import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { THEME, formatINR } from '../src/constants/theme';

interface KPIStatCardProps {
  label: string;
  value?: number; // in paise
  rawText?: string;
  sublabel?: string;
  icon: React.ReactNode;
  iconBgColor?: string;
  badgeText?: string;
  badgeVariant?: 'success' | 'warning' | 'danger' | 'info';
  onPress?: () => void;
  fullWidth?: boolean;
}

export const KPIStatCard: React.FC<KPIStatCardProps> = ({
  label,
  value,
  rawText,
  sublabel,
  icon,
  iconBgColor = THEME.colors.lightBlue,
  badgeText,
  badgeVariant = 'info',
  onPress,
  fullWidth = false,
}) => {
  const getBadgeColors = () => {
    switch (badgeVariant) {
      case 'success':
        return { bg: THEME.colors.successBg, text: THEME.colors.success };
      case 'warning':
        return { bg: THEME.colors.warningBg, text: THEME.colors.warning };
      case 'danger':
        return { bg: THEME.colors.dangerBg, text: THEME.colors.danger };
      default:
        return { bg: THEME.colors.lightBlue, text: THEME.colors.primaryBlue };
    }
  };

  const badgeStyle = getBadgeColors();

  const content = (
    <View style={[styles.card, fullWidth ? styles.cardFull : !onPress && styles.cardHalf]}>
      <View style={styles.topRow}>
        <View style={[styles.iconContainer, { backgroundColor: iconBgColor }]}>
          {icon}
        </View>
        {badgeText ? (
          <View style={[styles.badge, { backgroundColor: badgeStyle.bg }]}>
            <Text style={[styles.badgeText, { color: badgeStyle.text }]}>
              {badgeText}
            </Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.valueText} numberOfLines={1}>
        {rawText !== undefined ? rawText : formatINR(value)}
      </Text>

      <Text style={styles.labelText} numberOfLines={1}>
        {label}
      </Text>

      {sublabel ? (
        <Text style={styles.sublabelText} numberOfLines={1}>
          {sublabel}
        </Text>
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={fullWidth ? { width: '100%' } : { flex: 1, minWidth: 0 }}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.card,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    padding: 14,
    ...THEME.shadows.card,
    minHeight: 110,
    justifyContent: 'space-between',
  },
  cardFull: {
    width: '100%',
  },
  cardHalf: {
    flex: 1,
    minWidth: 0,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  valueText: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.colors.primaryText,
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  labelText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.secondaryText,
  },
  sublabelText: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    marginTop: 2,
  },
});
