import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, type } from './theme';

interface EmptyStateProps {
  emoji: string;
  title: string;
  message: string;
}

export function EmptyState({ emoji, title, message }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xl,
  },
  emoji: {
    fontSize: 44,
    marginBottom: spacing.sm,
  },
  title: {
    ...type.heading,
    color: colors.text,
  },
  message: {
    ...type.caption,
    color: colors.muted,
    textAlign: 'center',
  },
});
