import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { THEME, formatINR } from '../src/constants/theme';
import { Card } from './Card';

interface StatCardProps {
  title: string;
  value?: number; // in paise
  rawText?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'error' | 'neutral';
  onPress?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  rawText,
  subtitle,
  icon,
  variant = 'neutral',
  onPress,
}) => {
  const getAccentColor = () => {
    switch (variant) {
      case 'primary':
        return THEME.colors.primaryBlue;
      case 'success':
        return THEME.colors.success;
      case 'warning':
        return THEME.colors.warning;
      case 'error':
        return THEME.colors.error;
      default:
        return THEME.colors.primaryNavy;
    }
  };

  const content = (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        {icon && <View style={styles.icon}>{icon}</View>}
      </View>
      <Text style={[styles.value, { color: getAccentColor() }]} numberOfLines={1}>
        {rawText !== undefined ? rawText : formatINR(value)}
      </Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </Card>
  );

  if (onPress) {
    return <TouchableOpacity onPress={onPress} activeOpacity={0.8}>{content}</TouchableOpacity>;
  }

  return content;
};

const styles = StyleSheet.create({
  card: {
    padding: THEME.spacing.md,
    borderRadius: THEME.radius.card,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: {
    fontSize: 13,
    fontWeight: '500',
    color: THEME.colors.secondaryText,
    flex: 1,
  },
  icon: {
    marginLeft: 8,
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 11,
    color: THEME.colors.secondaryText,
    marginTop: 4,
  },
});
