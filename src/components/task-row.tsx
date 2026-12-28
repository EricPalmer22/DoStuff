import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { effortNames, screens } from '@/copy/voice';
import type { Category, Task } from '@/db/schema';
import { completeTask, skipTask, snoozeTask } from '@/db/tasks';
import { addDays } from '@/domain/day';
import { describeDueDay, describeRecurrence } from '@/domain/describe';
import { isOverdue as isTaskOverdue } from '@/domain/today';
import type { DayKey } from '@/domain/types';

import { PressableScale } from './pressable-scale';
import {
  categoryColor,
  colors,
  effortColors,
  fonts,
  radius,
  shadows,
  spacing,
  type,
} from './theme';

// Long enough to see the check fill in before the task moves away.
const CHECK_DELAY_MS = 250;

interface TaskRowProps {
  task: Task;
  category: Category | undefined;
  today: DayKey;
  timesDoneThisWeek: number;
}

export function TaskRow({ task, category, today, timesDoneThisWeek }: TaskRowProps) {
  const [expanded, setExpanded] = useState(false);
  const [checked, setChecked] = useState(false);
  const isOverdue = isTaskOverdue(task, today);
  const isDue = task.nextDueDay !== null && task.nextDueDay <= today;
  const accent = categoryColor(category?.name);
  const effortColor = effortColors[task.effort];
  const details = [
    category?.name,
    describeRecurrence(task.recurrence),
    task.recurrence.type === 'timesPerWeek'
      ? `${timesDoneThisWeek}/${task.recurrence.times} this week`
      : task.nextDueDay && describeDueDay(task.nextDueDay, today),
  ].filter(Boolean);

  const complete = () => {
    if (checked) return;
    setChecked(true);
    setTimeout(() => {
      completeTask(task, today);
      setChecked(false);
    }, CHECK_DELAY_MS);
  };

  return (
    <View style={[styles.row, { borderLeftColor: accent }, isOverdue && styles.overdueRow]}>
      <View style={styles.main}>
        <PressableScale
          onPress={complete}
          hitSlop={spacing.sm}
          style={[
            styles.check,
            { borderColor: accent },
            checked && { backgroundColor: colors.success, borderColor: colors.success },
          ]}
          accessibilityLabel={`Complete ${task.title}`}
        >
          {checked && (
            <Animated.Text entering={ZoomIn.springify()} style={styles.checkMark}>
              ✓
            </Animated.Text>
          )}
        </PressableScale>
        <Pressable style={styles.text} onPress={() => setExpanded(!expanded)}>
          <Text style={[styles.title, checked && styles.titleDone]}>{task.title}</Text>
          <Text style={[styles.details, isOverdue && styles.overdueText]}>
            {isOverdue && '⏰ '}
            {details.join(' · ')}
          </Text>
        </Pressable>
        <View style={[styles.effort, { backgroundColor: `${effortColor}22` }]}>
          <Text style={[styles.effortLabel, { color: effortColor }]}>
            {effortNames[task.effort]}
          </Text>
        </View>
      </View>

      {expanded && (
        <Animated.View entering={FadeIn.duration(200)} style={styles.actions}>
          <RowAction label={screens.skipButton} onPress={() => skipTask(task, today)} />
          {isDue && (
            <RowAction label="Tomorrow" onPress={() => snoozeTask(task.id, addDays(today, 1))} />
          )}
          <RowAction label="Edit" onPress={() => router.push(`/tasks/${task.id}`)} />
        </Animated.View>
      )}
    </View>
  );
}

function RowAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} style={styles.action}>
      <Text style={styles.actionLabel}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderLeftWidth: 5,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    ...shadows.card,
  },
  overdueRow: {
    backgroundColor: colors.overdueSoft,
  },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  check: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    borderWidth: 3,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    fontFamily: fonts.black,
    fontSize: 18,
    color: colors.onColor,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...type.heading,
    color: colors.text,
  },
  titleDone: {
    color: colors.muted,
    textDecorationLine: 'line-through',
  },
  details: {
    ...type.caption,
    color: colors.muted,
  },
  overdueText: {
    color: colors.overdue,
  },
  effort: {
    paddingVertical: 3,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
  },
  effortLabel: {
    ...type.label,
    fontSize: 10,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  action: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  actionLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    color: colors.primary,
  },
});
