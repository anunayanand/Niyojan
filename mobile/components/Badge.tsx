import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME } from '../src/constants/theme';

interface BadgeProps {
  label: string;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'info',
  size = 'md',
}) => {
  const getBadgeStyle = () => {
    switch (variant) {
      case 'success':
        return { bg: THEME.colors.successBg, text: THEME.colors.success };
      case 'warning':
        return { bg: THEME.colors.warningBg, text: THEME.colors.warning };
      case 'error':
        return { bg: THEME.colors.errorBg, text: THEME.colors.error };
      case 'neutral':
        return { bg: '#F1F5F9', text: '#475569' };
      default:
        return { bg: THEME.colors.softBlueSurface, text: THEME.colors.primaryNavy };
    }
  };

  const { bg, text } = getBadgeStyle();

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: bg },
        size === 'sm' ? styles.badgeSm : styles.badgeMd,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: text },
          size === 'sm' ? styles.textSm : styles.textMd,
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: THEME.radius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeSm: {
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  badgeMd: {
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  text: {
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  textSm: {
    fontSize: 11,
  },
  textMd: {
    fontSize: 12,
  },
});
