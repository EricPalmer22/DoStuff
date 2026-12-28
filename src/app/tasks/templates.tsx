import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/components/theme';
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
      <Text style={styles.hint}>Tap Add to put a task on today&apos;s list. Edit it any time.</Text>

      {TEMPLATE_CATEGORIES.map((categoryName) => {
        const category = categories.find((c) => c.name === categoryName);
        if (!category) return null;
        const templates = TASK_TEMPLATES.filter((t) => t.category === categoryName);
        const open = openCategory === categoryName;

        return (
          <View key={categoryName} style={styles.section}>
            <Pressable
              onPress={() => setOpenCategory(open ? null : categoryName)}
              style={styles.sectionHeader}
            >
              <Text style={styles.sectionTitle}>{categoryName}</Text>
              <Text style={styles.sectionCount}>
                {templates.length} {open ? '▾' : '▸'}
              </Text>
            </Pressable>
            {open &&
              templates.map((template) => {
                const added = activeTitles.has(template.title);
                const repeats = describeRecurrence(template.recurrence);

                return (
                  <View key={template.title} style={styles.row}>
                    <View style={styles.text}>
                      <Text style={styles.title}>{template.title}</Text>
                      <Text style={styles.details}>
                        {repeats} · {template.effort}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => createTaskFromTemplate(template, category.id, today)}
                      disabled={added}
                      style={[styles.add, added && styles.added]}
                    >
                      <Text style={[styles.addLabel, added && styles.addedLabel]}>
                        {added ? 'Added ✓' : 'Add'}
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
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
  hint: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
  },
  section: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  sectionCount: {
    fontSize: 14,
    color: colors.muted,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.muted,
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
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
  add: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  added: {
    backgroundColor: colors.background,
  },
  addLabel: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  addedLabel: {
    color: colors.success,
  },
});
