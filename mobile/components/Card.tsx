import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { THEME } from '../src/constants/theme';

interface CardProps extends ViewProps {
  variant?: 'elevated' | 'flat' | 'surface' | 'highlight';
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
      case 'highlight':
        return styles.highlight;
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
    padding: 16,
    marginVertical: 6,
  },
  elevated: {
    backgroundColor: THEME.colors.white,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    ...THEME.shadows.card,
  },
  flat: {
    backgroundColor: THEME.colors.white,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  surface: {
    backgroundColor: THEME.colors.lightBlue,
    borderWidth: 1,
    borderColor: '#D8E5FB',
  },
  highlight: {
    backgroundColor: THEME.colors.softBlueSurface,
    borderWidth: 1.5,
    borderColor: THEME.colors.secondaryBlue,
  },
});
