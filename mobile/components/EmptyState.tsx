import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME } from '../src/constants/theme';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description?: string;
  message?: string;
  icon?: React.ReactNode;
  actionTitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  message,
  icon,
  actionTitle,
  actionLabel,
  onAction,
}) => {
  const displayText = description || message;
  const buttonTitle = actionTitle || actionLabel;

  return (
    <View style={styles.container}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={styles.title}>{title}</Text>
      {displayText && <Text style={styles.description}>{displayText}</Text>}
      {buttonTitle && onAction && (
        <Button
          title={buttonTitle}
          onPress={onAction}
          style={styles.actionBtn}
          size="sm"
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
  },
  iconContainer: {
    marginBottom: 12,
    opacity: 0.8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.primaryNavy,
    textAlign: 'center',
  },
  description: {
    fontSize: 13,
    color: THEME.colors.secondaryText,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
    maxWidth: 280,
    lineHeight: 18,
  },
  actionBtn: {
    minWidth: 120,
  },
});
