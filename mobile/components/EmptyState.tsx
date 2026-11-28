import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME } from '../src/constants/theme';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  actionTitle?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  actionTitle,
  onAction,
}) => {
  return (
    <View style={styles.container}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={styles.title}>{title}</Text>
      {description && <Text style={styles.description}>{description}</Text>}
      {actionTitle && onAction && (
        <Button
          title={actionTitle}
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
    fontWeight: '600',
    color: THEME.colors.primaryText,
    textAlign: 'center',
  },
  description: {
    fontSize: 13,
    color: THEME.colors.secondaryText,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
    maxWidth: 280,
  },
  actionBtn: {
    marginTop: 8,
  },
});
