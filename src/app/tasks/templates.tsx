import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';

import { PressableScale } from '@/components/pressable-scale';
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
import { EFFORT_POINTS } from '@/config/balance';
import { TASK_TEMPLATES, TEMPLATE_CATEGORIES } from '@/config/task-templates';
import { createTaskFromTemplate } from '@/db/tasks';
import { describeRecurrence } from '@/domain/describe';
import { useActiveTasks, useCategories } from '@/hooks/use-tasks';
import { useToday } from '@/hooks/use-today';

export default function TemplatesScreen() {
  const today = useToday();
  const categories = useCategories();
  const activeTitles = new Set(useActiveTasks().map((task) => task.title));
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heroEmoji}>✨</Text>
        <Text style={styles.heroText}>
          Tap Add to put a task on today&apos;s list. You can edit it any time.
        </Text>
      </View>

      {TEMPLATE_CATEGORIES.map((categoryName, index) => {
        const category = categories.find((c) => c.name === categoryName);
        if (!category) return null;
        const templates = TASK_TEMPLATES.filter((t) => t.category === categoryName);
        const open = openCategory === categoryName;
        const tint = categoryColor(categoryName);

        return (
          <Animated.View
            key={categoryName}
            entering={FadeInDown.delay(index * 60)}
            layout={LinearTransition}
            style={styles.section}
          >
            <PressableScale
              onPress={() => setOpenCategory(open ? null : categoryName)}
              style={[styles.sectionHeader, { borderLeftColor: tint }]}
            >
              <View style={[styles.dot, { backgroundColor: tint }]} />
              <Text style={styles.sectionTitle}>{categoryName}</Text>
              <View style={[styles.count, { backgroundColor: `${tint}22` }]}>
                <Text style={[styles.countLabel, { color: tint }]}>{templates.length}</Text>
              </View>
              <Animated.Text style={[styles.chevron, open && styles.chevronOpen]}>›</Animated.Text>
            </PressableScale>

            {open &&
              templates.map((template, templateIndex) => {
                const added = activeTitles.has(template.title);
                const effortColor = effortColors[template.effort];

                return (
                  <Animated.View
                    key={template.title}
                    entering={FadeInDown.delay(templateIndex * 30)}
                    style={styles.row}
                  >
                    <View style={styles.text}>
                      <Text style={styles.title}>{template.title}</Text>
                      <View style={styles.meta}>
                        <View style={[styles.effort, { backgroundColor: `${effortColor}22` }]}>
                          <Text style={[styles.effortLabel, { color: effortColor }]}>
                            {template.effort} · +{EFFORT_POINTS[template.effort]}
                          </Text>
                        </View>
                        <Text style={styles.details}>
                          {describeRecurrence(template.recurrence)}
                        </Text>
                      </View>
                    </View>
                    <PressableScale
                      onPress={() => createTaskFromTemplate(template, category.id, today)}
                      disabled={added}
                      style={[styles.add, added ? styles.added : styles.addReady]}
                    >
                      <Animated.Text
                        key={String(added)}
                        entering={FadeIn}
                        style={[styles.addLabel, added && styles.addedLabel]}
                      >
                        {added ? 'Added ✓' : '+ Add'}
                      </Animated.Text>
                    </PressableScale>
                  </Animated.View>
                );
              })}
          </Animated.View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  heroEmoji: {
    fontSize: 28,
  },
  heroText: {
    ...type.caption,
    flex: 1,
    color: colors.primaryDark,
  },
  section: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderLeftWidth: 6,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    ...shadows.card,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: radius.pill,
  },
  sectionTitle: {
    ...type.heading,
    flex: 1,
    color: colors.text,
  },
  count: {
    minWidth: 28,
    alignItems: 'center',
    borderRadius: radius.pill,
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
  },
  countLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 13,
  },
  chevron: {
    fontFamily: fonts.black,
    fontSize: 24,
    lineHeight: 26,
    color: colors.muted,
    transform: [{ rotate: '0deg' }],
    transitionProperty: 'transform',
    transitionDuration: 200,
  },
  chevronOpen: {
    transform: [{ rotate: '90deg' }],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginLeft: spacing.md,
    ...shadows.card,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    ...type.body,
    color: colors.text,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  effort: {
    borderRadius: radius.pill,
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
  },
  effortLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 12,
  },
  details: {
    ...type.caption,
    color: colors.muted,
  },
  add: {
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  addReady: {
    backgroundColor: colors.primary,
    boxShadow: `0 3px 0 ${colors.primaryDark}`,
  },
  added: {
    backgroundColor: colors.successSoft,
  },
  addLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    color: colors.onColor,
  },
  addedLabel: {
    color: colors.successDark,
  },
});
