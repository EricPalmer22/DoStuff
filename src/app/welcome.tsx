import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { screens } from '@/copy/voice';
import { Bouncing } from '@/components/bouncing';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { colors, gradients, radius, spacing, type } from '@/components/theme';
import { TASK_TEMPLATES, type TaskTemplate } from '@/config/task-templates';
import { updateSettings } from '@/db/settings';
import { createTaskFromTemplate } from '@/db/tasks';
import { useCategories } from '@/hooks/use-tasks';
import { useToday } from '@/hooks/use-today';

const HOW_IT_WORKS = [
  ['🥚', colors.goldSoft, 'Finish your first task to hatch a companion. It grows as you level up.'],
  [
    '🔥',
    colors.overdueSoft,
    'Do at least one task a day to build a streak. Every week earns a ❄️ freeze for a day off.',
  ],
  [
    '🧦',
    colors.primarySoft,
    "Chores left overdue clutter your companion's home. Rewards from tasks decorate it.",
  ],
];

const STARTER_TEMPLATES = TASK_TEMPLATES.filter((template) => template.starter);

export default function WelcomeScreen() {
  const today = useToday();
  const categories = useCategories();
  const [picked, setPicked] = useState<TaskTemplate[]>([]);
  const insets = useSafeAreaInsets();

  function togglePick(task: TaskTemplate) {
    setPicked(picked.includes(task) ? picked.filter((t) => t !== task) : [...picked, task]);
  }

  function finish() {
    for (const task of picked) {
      const category = categories.find((c) => c.name === task.category);
      if (category) createTaskFromTemplate(task, category.id, today);
    }
    updateSettings({ onboarded: true });
    router.replace('/');
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + spacing.xl }]}
    >
      <Animated.View entering={FadeInDown.springify()} style={styles.hero}>
        <Bouncing active style={styles.heroBadge}>
          <Text style={styles.heroEmoji}>🥚</Text>
        </Bouncing>
        <Text style={styles.heading}>{screens.welcomeTitle}</Text>
        <Text style={styles.subheading}>{screens.welcomeSubtitle}</Text>
      </Animated.View>

      {HOW_IT_WORKS.map(([icon, tint, text], index) => (
        <Animated.View key={icon} entering={FadeInDown.delay(150 + index * 100).springify()}>
          <Card style={styles.point}>
            <View style={[styles.iconBadge, { backgroundColor: tint }]}>
              <Text style={styles.icon}>{icon}</Text>
            </View>
            <Text style={styles.pointText}>{text}</Text>
          </Card>
        </Animated.View>
      ))}

      <Animated.View entering={FadeInDown.delay(500).springify()} style={styles.pickSection}>
        <Text style={styles.sectionTitle}>Pick some tasks to start with</Text>
        <Text style={styles.hint}>
          More templates are under New task, and you can add your own.
        </Text>
        <View style={styles.chips}>
          {STARTER_TEMPLATES.map((task) => (
            <Chip
              key={task.title}
              label={task.title}
              selected={picked.includes(task)}
              onPress={() => togglePick(task)}
            />
          ))}
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(600).springify()}>
        <Button
          label={
            picked.length > 0
              ? `Start with ${picked.length} task${picked.length === 1 ? '' : 's'} 🚀`
              : 'Start with no tasks'
          }
          onPress={finish}
          style={styles.button}
        />
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundImage: gradients.backdrop,
  },
  container: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  heroBadge: {
    width: 112,
    height: 112,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    boxShadow: '0 0 0 8px rgba(180, 76, 255, 0.15), 0 0 36px rgba(180, 76, 255, 0.5)',
  },
  heroEmoji: {
    fontSize: 64,
    lineHeight: 76,
  },
  heading: {
    ...type.display,
    color: colors.text,
    textAlign: 'center',
  },
  subheading: {
    ...type.body,
    color: colors.muted,
    textAlign: 'center',
  },
  point: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 26,
  },
  pointText: {
    ...type.body,
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  pickSection: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  sectionTitle: {
    ...type.title,
    color: colors.text,
  },
  hint: {
    ...type.caption,
    color: colors.muted,
    marginBottom: spacing.xs,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  button: {
    marginTop: spacing.lg,
  },
});
