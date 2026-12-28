import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { EFFORT_POINTS } from '@/config/balance';
import type { Category } from '@/db/schema';
import { undoCompletion } from '@/db/tasks';
import type { Effort } from '@/domain/types';

import { PressableScale } from './pressable-scale';
import { categoryColor, colors, fonts, radius, spacing, type } from './theme';

interface DoneRowProps {
  eventId: number;
  title: string;
  effort: Effort;
  category: Category | undefined;
}

/** A task finished today, kept on the list with its check filled in. Tap it to undo. */
export function DoneRow({ eventId, title, effort, category }: DoneRowProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Pressable
      onPress={() => setExpanded(!expanded)}
      style={[styles.row, { borderLeftColor: categoryColor(category?.name) }]}
    >
      <View style={styles.main}>
        <View style={styles.check}>
          <Text style={styles.checkMark}>✓</Text>
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.points}>+{EFFORT_POINTS[effort]}</Text>
      </View>

      {expanded && (
        <Animated.View entering={FadeIn.duration(200)} style={styles.actions}>
          <PressableScale onPress={() => undoCompletion(eventId)} style={styles.undo}>
            <Text style={styles.undoLabel}>↩ Undo</Text>
          </PressableScale>
        </Animated.View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderLeftWidth: 5,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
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
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  undo: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  undoLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    color: colors.primary,
  },
});
