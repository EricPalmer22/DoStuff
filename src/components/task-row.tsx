import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Category, Task } from '@/db/schema';
import { completeTask, skipTask, snoozeTask } from '@/db/tasks';
import { addDays } from '@/domain/day';
import { describeDueDay, describeRecurrence } from '@/domain/describe';
import { isOverdue as isTaskOverdue } from '@/domain/today';
import type { DayKey } from '@/domain/types';

import { colors, spacing } from './theme';

interface TaskRowProps {
  task: Task;
  category: Category | undefined;
  today: DayKey;
  timesDoneThisWeek: number;
}

export function TaskRow({ task, category, today, timesDoneThisWeek }: TaskRowProps) {
  const [expanded, setExpanded] = useState(false);
  const isOverdue = isTaskOverdue(task, today);
  const isDue = task.nextDueDay !== null && task.nextDueDay <= today;
  const details = [
    category?.name,
    describeRecurrence(task.recurrence),
    task.recurrence.type === 'timesPerWeek'
      ? `${timesDoneThisWeek}/${task.recurrence.times} this week`
      : task.nextDueDay && describeDueDay(task.nextDueDay, today),
  ].filter(Boolean);

  return (
    <View style={styles.row}>
      <View style={styles.main}>
        <Pressable
          onPress={() => completeTask(task, today)}
          hitSlop={spacing.sm}
          style={styles.checkbox}
          accessibilityLabel={`Complete ${task.title}`}
        />
        <Pressable style={styles.text} onPress={() => setExpanded(!expanded)}>
          <Text style={styles.title}>{task.title}</Text>
          <Text style={[styles.details, isOverdue && styles.overdue]}>{details.join(' · ')}</Text>
        </Pressable>
        <Text style={styles.effort}>{task.effort}</Text>
      </View>

      {expanded && (
        <View style={styles.actions}>
          <RowAction label="Skip" onPress={() => skipTask(task, today)} />
          {isDue && (
            <RowAction label="Tomorrow" onPress={() => snoozeTask(task.id, addDays(today, 1))} />
          )}
          <RowAction label="Edit" onPress={() => router.push(`/tasks/${task.id}`)} />
        </View>
      )}
    </View>
  );
}

function RowAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.action}>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
    gap: spacing.sm,
  },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  text: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    color: colors.text,
  },
  details: {
    fontSize: 13,
    color: colors.muted,
  },
  overdue: {
    color: colors.overdue,
  },
  effort: {
    fontSize: 12,
    color: colors.muted,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  action: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: 6,
    backgroundColor: colors.background,
  },
  actionLabel: {
    color: colors.primary,
  },
});
