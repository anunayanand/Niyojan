import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { THEME } from '../src/constants/theme';

interface CardProps extends ViewProps {
  variant?: 'elevated' | 'flat' | 'surface';
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  variant = 'elevated',
  style,
  children,
  ...props
}) => {
  const getVariantStyle = () => {
    switch (variant) {
      case 'surface':
        return styles.surface;
      case 'flat':
        return styles.flat;
      default:
        return styles.elevated;
    }
  };

  return (
    <View style={[styles.base, getVariantStyle(), style]} {...props}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: THEME.radius.card,
    padding: THEME.spacing.lg,
    marginVertical: THEME.spacing.sm,
  },
  elevated: {
    backgroundColor: THEME.colors.white,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  flat: {
    backgroundColor: THEME.colors.white,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  surface: {
    backgroundColor: THEME.colors.softBlueSurface,
    borderWidth: 1,
    borderColor: '#D4E2FC',
  },
});
