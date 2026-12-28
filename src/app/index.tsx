import { Link, Redirect, Stack } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { CompanionCard } from '@/components/companion-card';
import { HeaderButton } from '@/components/header-button';
import { ProgressHeader } from '@/components/progress-header';
import { TaskRow } from '@/components/task-row';
import { colors, spacing } from '@/components/theme';
import type { Task } from '@/db/schema';
import { groupTasksForToday } from '@/domain/today';
import { useSettings } from '@/hooks/use-settings';
import { useActiveTasks, useCategories } from '@/hooks/use-tasks';
import { useAdvanceDay, useToday } from '@/hooks/use-today';
import { useWeekCompletions } from '@/hooks/use-week-completions';

export default function TodayScreen() {
  const today = useToday();
  const advanceDay = useAdvanceDay();
  const tasks = useActiveTasks();
  const categories = useCategories();
  const settings = useSettings();
  const weekCompletions = useWeekCompletions();
  const groups = groupTasksForToday(tasks, today);
  const nothingDue = groups.overdue.length === 0 && groups.dueToday.length === 0;

  const renderSection = (title: string, sectionTasks: Task[]) =>
    sectionTasks.length > 0 && (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {sectionTasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            category={categories.find((c) => c.id === task.categoryId)}
            today={today}
            timesDoneThisWeek={weekCompletions.get(task.id) ?? 0}
          />
        ))}
      </View>
    );

  if (!settings) return null;
  if (!settings.onboarded) return <Redirect href="/welcome" />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={styles.headerButtons}>
              {__DEV__ && <HeaderButton label="Day +1" onPress={advanceDay} />}
              <Link href="/stats" asChild>
                <HeaderButton label="📊" />
              </Link>
              <Link href="/tasks" asChild>
                <HeaderButton label="All" />
              </Link>
              <Link href="/tasks/new" asChild>
                <HeaderButton label="+ New" />
              </Link>
              <Link href="/settings" asChild>
                <HeaderButton label="⚙️" />
              </Link>
            </View>
          ),
        }}
      />

      <CompanionCard />
      <ProgressHeader />
      {nothingDue && <Text style={styles.empty}>Nothing due today.</Text>}
      {renderSection('Overdue', groups.overdue)}
      {renderSection('Today', groups.dueToday)}
      {renderSection('Coming up', groups.upcoming)}
      {renderSection('Anytime', groups.anytime)}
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
  empty: {
    textAlign: 'center',
    color: colors.muted,
    marginTop: spacing.xl,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
});
