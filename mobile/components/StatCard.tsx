import React from 'react';
import { THEME } from '../src/constants/theme';
import { KPIStatCard } from './KPIStatCard';

interface StatCardProps {
  title: string;
  value?: number; // in paise
  rawText?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'error' | 'neutral';
  onPress?: () => void;
  fullWidth?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  rawText,
  subtitle,
  icon,
  variant = 'neutral',
  onPress,
  fullWidth = false,
}) => {
  const getIconBgColor = () => {
    switch (variant) {
      case 'primary':
        return THEME.colors.lightBlue;
      case 'success':
        return THEME.colors.successBg;
      case 'warning':
        return THEME.colors.warningBg;
      case 'error':
        return THEME.colors.dangerBg;
      default:
        return THEME.colors.softBlueSurface;
    }
  };

  return (
    <KPIStatCard
      label={title}
      value={value}
      rawText={rawText}
      sublabel={subtitle}
      icon={icon}
      iconBgColor={getIconBgColor()}
      onPress={onPress}
      fullWidth={fullWidth}
    />
  );
};
