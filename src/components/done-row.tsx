import { StyleSheet, Text, View } from 'react-native';

import { EFFORT_POINTS } from '@/config/balance';
import type { Category } from '@/db/schema';
import type { Effort } from '@/domain/types';

import { categoryColor, colors, fonts, radius, spacing, type } from './theme';

interface DoneRowProps {
  title: string;
  effort: Effort;
  category: Category | undefined;
}

/** A task finished today, kept on the list with its check filled in. */
export function DoneRow({ title, effort, category }: DoneRowProps) {
  return (
    <View style={[styles.row, { borderLeftColor: categoryColor(category?.name) }]}>
      <View style={styles.check}>
        <Text style={styles.checkMark}>✓</Text>
      </View>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <Text style={styles.points}>+{EFFORT_POINTS[effort]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderLeftWidth: 5,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    opacity: 0.75,
  },
  check: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    fontFamily: fonts.black,
    fontSize: 18,
    color: colors.background,
  },
  title: {
    ...type.heading,
    flex: 1,
    color: colors.muted,
    textDecorationLine: 'line-through',
  },
  points: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    color: colors.success,
  },
});
