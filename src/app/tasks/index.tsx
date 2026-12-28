import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { EmptyState } from '@/components/empty-state';
import { PressableScale } from '@/components/pressable-scale';
import { SectionHeader } from '@/components/section-header';
import {
  categoryColor,
  colors,
  effortColors,
  fonts,
  radius,
  shadows,
  spacing,
  type,
} from '@/components/theme';
import { describeDueDay, describeRecurrence } from '@/domain/describe';
import { useActiveTasks, useCategories } from '@/hooks/use-tasks';
import { useToday } from '@/hooks/use-today';

export default function AllTasksScreen() {
  const today = useToday();
  const tasks = useActiveTasks();
  const categories = useCategories();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {tasks.length === 0 && (
        <EmptyState
          emoji="📝"
          title="No tasks yet"
          message="Add a task or pick one from the templates to get started."
        />
      )}
      {categories.map((category, index) => {
        const categoryTasks = tasks.filter((task) => task.categoryId === category.id);
        if (categoryTasks.length === 0) return null;
        const tint = categoryColor(category.name);

        return (
          <Animated.View
            key={category.id}
            entering={FadeInDown.delay(index * 60)}
            style={styles.section}
          >
            <SectionHeader
              title={category.name}
              right={
                <View style={[styles.count, { backgroundColor: `${tint}22` }]}>
                  <Text style={[styles.countLabel, { color: tint }]}>{categoryTasks.length}</Text>
                </View>
              }
            />
            {categoryTasks.map((task) => (
              <PressableScale
                key={task.id}
                style={[styles.row, { borderLeftColor: tint }]}
                onPress={() => router.push(`/tasks/${task.id}`)}
              >
                <View style={styles.text}>
                  <Text style={styles.title}>{task.title}</Text>
                  <Text style={styles.details}>
                    {describeRecurrence(task.recurrence)}
                    {task.nextDueDay ? ` · next ${describeDueDay(task.nextDueDay, today)}` : ''}
                  </Text>
                </View>
                <View style={[styles.effortDot, { backgroundColor: effortColors[task.effort] }]} />
                <Text style={styles.chevron}>›</Text>
              </PressableScale>
            ))}
          </Animated.View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.xl,
  },
  section: {
    gap: spacing.sm,
  },
  count: {
    minWidth: 24,
    alignItems: 'center',
    borderRadius: radius.pill,
    paddingVertical: 1,
    paddingHorizontal: spacing.sm,
  },
  countLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderLeftWidth: 5,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    ...shadows.card,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...type.body,
    color: colors.text,
  },
  details: {
    ...type.caption,
    color: colors.muted,
  },
  effortDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
  },
  chevron: {
    fontFamily: fonts.black,
    fontSize: 22,
    color: colors.border,
  },
});
