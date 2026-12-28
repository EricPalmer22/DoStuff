import { Link, Redirect, router, Stack } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CompanionCard } from '@/components/companion-card';
import { DoneRow } from '@/components/done-row';
import { EmptyState } from '@/components/empty-state';
import { HeaderButton } from '@/components/header-button';
import { PressableScale } from '@/components/pressable-scale';
import { ProgressHeader } from '@/components/progress-header';
import { SectionHeader } from '@/components/section-header';
import { TaskRow } from '@/components/task-row';
import { colors, fonts, gradients, radius, shadows, spacing } from '@/components/theme';
import type { Task } from '@/db/schema';
import { groupTasksForToday } from '@/domain/today';
import { useDoneToday } from '@/hooks/use-done-today';
import { useSettings } from '@/hooks/use-settings';
import { useActiveTasks, useCategories } from '@/hooks/use-tasks';
import { useAdvanceDay, useToday } from '@/hooks/use-today';
import { useWeekCompletions } from '@/hooks/use-week-completions';

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const today = useToday();
  const advanceDay = useAdvanceDay();
  const tasks = useActiveTasks();
  const categories = useCategories();
  const settings = useSettings();
  const weekCompletions = useWeekCompletions();
  const doneToday = useDoneToday();
  const doneIds = new Set(doneToday.map((done) => done.task.id));
  const groups = groupTasksForToday(tasks, today);
  const notDoneToday = (task: Task) => !doneIds.has(task.id);
  const nothingDue = groups.overdue.length === 0 && groups.dueToday.length === 0;

  const renderSection = (title: string, accent: string, sectionTasks: Task[]) =>
    sectionTasks.length > 0 && (
      <Animated.View layout={LinearTransition} style={styles.section}>
        <SectionHeader
          title={title}
          right={
            <View style={[styles.count, { backgroundColor: accent }]}>
              <Text style={styles.countLabel}>{sectionTasks.length}</Text>
            </View>
          }
        />
        {sectionTasks.map((task, index) => (
          <Animated.View
            key={task.id}
            entering={FadeInDown.delay(index * 40)}
            exiting={FadeOut.duration(150)}
            layout={LinearTransition}
          >
            <TaskRow
              task={task}
              category={categories.find((c) => c.id === task.categoryId)}
              today={today}
              timesDoneThisWeek={weekCompletions.get(task.id) ?? 0}
            />
          </Animated.View>
        ))}
      </Animated.View>
    );

  if (!settings) return null;
  if (!settings.onboarded) return <Redirect href="/welcome" />;

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={styles.headerButtons}>
              {__DEV__ && <HeaderButton label="Day +1" onPress={advanceDay} />}
              <Link href="/friends" asChild>
                <HeaderButton label="👥" />
              </Link>
              <Link href="/stats" asChild>
                <HeaderButton label="📊" />
              </Link>
              <Link href="/tasks" asChild>
                <HeaderButton label="All" />
              </Link>
              <Link href="/settings" asChild>
                <HeaderButton label="⚙️" />
              </Link>
            </View>
          ),
        }}
      />

      <ScrollView contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 96 }]}>
        <Animated.View entering={FadeInDown.springify()}>
          <CompanionCard />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(80).springify()}>
          <ProgressHeader />
        </Animated.View>
        {nothingDue && (
          <EmptyState
            emoji="🌤️"
            title="All clear for today!"
            message="Nothing is due. Enjoy the breather, or get ahead on something below."
          />
        )}
        {renderSection('⏰ Overdue', colors.overdue, groups.overdue)}
        {renderSection('☀️ Today', colors.primary, groups.dueToday)}
        {doneToday.length > 0 && (
          <Animated.View layout={LinearTransition} style={styles.section}>
            <SectionHeader
              title="✅ Done today"
              right={
                <View style={[styles.count, { backgroundColor: colors.success }]}>
                  <Text style={styles.countLabel}>{doneToday.length}</Text>
                </View>
              }
            />
            {doneToday.map((done) => (
              <Animated.View key={done.eventId} entering={FadeInDown} layout={LinearTransition}>
                <DoneRow
                  eventId={done.eventId}
                  title={done.task.title}
                  effort={done.effort}
                  category={categories.find((c) => c.id === done.task.categoryId)}
                />
              </Animated.View>
            ))}
          </Animated.View>
        )}
        {renderSection('📅 Coming up', colors.muted, groups.upcoming.filter(notDoneToday))}
        {renderSection('✨ Anytime', colors.epic, groups.anytime.filter(notDoneToday))}
      </ScrollView>

      <PressableScale
        onPress={() => router.push('/tasks/new')}
        style={[styles.fab, { bottom: insets.bottom + spacing.lg }]}
        accessibilityLabel="New task"
      >
        <Text style={styles.fabLabel}>＋ New task</Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  container: {
    padding: spacing.lg,
    gap: spacing.xl,
  },
  section: {
    gap: spacing.sm + 2,
  },
  count: {
    minWidth: 24,
    height: 24,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countLabel: {
    fontFamily: fonts.black,
    fontSize: 13,
    color: colors.onColor,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    backgroundImage: gradients.hero,
    ...shadows.raised,
  },
  fabLabel: {
    fontFamily: fonts.black,
    fontSize: 17,
    color: colors.onColor,
  },
});
