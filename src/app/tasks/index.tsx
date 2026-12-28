import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/components/theme';
import { describeDueDay, describeRecurrence } from '@/domain/describe';
import { useActiveTasks, useCategories } from '@/hooks/use-tasks';
import { useToday } from '@/hooks/use-today';

export default function AllTasksScreen() {
  const today = useToday();
  const tasks = useActiveTasks();
  const categories = useCategories();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {tasks.length === 0 && <Text style={styles.empty}>No tasks yet.</Text>}
      {categories.map((category) => {
        const categoryTasks = tasks.filter((task) => task.categoryId === category.id);
        if (categoryTasks.length === 0) return null;

        return (
          <View key={category.id} style={styles.section}>
            <Text style={styles.sectionTitle}>{category.name}</Text>
            {categoryTasks.map((task) => (
              <Pressable
                key={task.id}
                style={styles.row}
                onPress={() => router.push(`/tasks/${task.id}`)}
              >
                <Text style={styles.title}>{task.title}</Text>
                <Text style={styles.details}>
                  {describeRecurrence(task.recurrence)}
                  {task.nextDueDay ? ` · next ${describeDueDay(task.nextDueDay, today)}` : ''}
                </Text>
              </Pressable>
            ))}
          </View>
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
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.muted,
    textTransform: 'uppercase',
  },
  row: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
  },
  title: {
    fontSize: 16,
    color: colors.text,
  },
  details: {
    fontSize: 13,
    color: colors.muted,
  },
  empty: {
    textAlign: 'center',
    color: colors.muted,
    marginTop: spacing.xl,
  },
});
