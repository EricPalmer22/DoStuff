import { router, useLocalSearchParams } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { TaskForm } from '@/components/task-form';
import { colors, fonts, radius, spacing } from '@/components/theme';
import { archiveTask, updateTask } from '@/db/tasks';
import { useCategories, useTask } from '@/hooks/use-tasks';
import { useToday } from '@/hooks/use-today';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const today = useToday();
  const task = useTask(Number(id));
  const categories = useCategories();

  if (!task || categories.length === 0) return null;

  function confirmDelete() {
    Alert.alert('Delete task?', `"${task.title}" will be removed. Its history is kept.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          archiveTask(task.id);
          router.back();
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <TaskForm
        task={task}
        categories={categories}
        today={today}
        onSubmit={(values) => {
          updateTask(task.id, values);
          router.back();
        }}
      />
      <View style={styles.footer}>
        <PressableScale onPress={confirmDelete} style={styles.delete}>
          <Text style={styles.deleteLabel}>🗑️ Delete task</Text>
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  delete: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  deleteLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 15,
    color: colors.dangerDark,
  },
});
