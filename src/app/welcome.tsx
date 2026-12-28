import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/chip';
import { colors, spacing } from '@/components/theme';
import { STARTER_TASKS, type StarterTask } from '@/config/starter-tasks';
import { updateSettings } from '@/db/settings';
import { createTask } from '@/db/tasks';
import { useCategories } from '@/hooks/use-tasks';
import { useToday } from '@/hooks/use-today';

const HOW_IT_WORKS = [
  ['🥚', 'Finish your first task to hatch a companion. It grows as you level up.'],
  [
    '🔥',
    'Do at least one task a day to build a streak. Every week earns a ❄️ freeze for a day off.',
  ],
  ['🧦', "Chores left overdue clutter your companion's home. Rewards from tasks decorate it."],
];

export default function WelcomeScreen() {
  const today = useToday();
  const categories = useCategories();
  const [picked, setPicked] = useState<StarterTask[]>([]);

  function togglePick(task: StarterTask) {
    setPicked(picked.includes(task) ? picked.filter((t) => t !== task) : [...picked, task]);
  }

  function finish() {
    for (const task of picked) {
      const category = categories.find((c) => c.name === task.category);
      if (!category) continue;
      createTask({
        title: task.title,
        categoryId: category.id,
        effort: task.effort,
        recurrence: { type: 'afterCompletion', every: task.every, unit: task.unit },
        nextDueDay: today,
      });
    }
    updateSettings({ onboarded: true });
    router.replace('/');
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Welcome to DoStuff</Text>

      <View style={styles.card}>
        {HOW_IT_WORKS.map(([icon, text]) => (
          <View key={icon} style={styles.point}>
            <Text style={styles.icon}>{icon}</Text>
            <Text style={styles.pointText}>{text}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Pick some tasks to start with</Text>
      <Text style={styles.hint}>You can edit them or add your own any time.</Text>
      <View style={styles.chips}>
        {STARTER_TASKS.map((task) => (
          <Chip
            key={task.title}
            label={task.title}
            selected={picked.includes(task)}
            onPress={() => togglePick(task)}
          />
        ))}
      </View>

      <Pressable onPress={finish} style={styles.button}>
        <Text style={styles.buttonLabel}>
          {picked.length > 0
            ? `Start with ${picked.length} task${picked.length === 1 ? '' : 's'}`
            : 'Start with no tasks'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  heading: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.md,
  },
  point: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  icon: {
    fontSize: 28,
  },
  pointText: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing.md,
  },
  hint: {
    fontSize: 13,
    color: colors.muted,
    marginTop: -spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  buttonLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
