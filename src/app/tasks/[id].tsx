import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { TaskForm } from '@/components/task-form';
import { colors, spacing } from '@/components/theme';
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
      <Pressable onPress={confirmDelete} style={styles.delete}>
        <Text style={styles.deleteLabel}>Delete task</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  delete: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  deleteLabel: {
    color: colors.danger,
    fontSize: 16,
  },
});
