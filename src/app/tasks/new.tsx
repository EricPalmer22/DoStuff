import { router } from 'expo-router';

import { TaskForm } from '@/components/task-form';
import { createTask } from '@/db/tasks';
import { useCategories } from '@/hooks/use-tasks';
import { useToday } from '@/hooks/use-today';

export default function NewTaskScreen() {
  const today = useToday();
  const categories = useCategories();

  // Live queries start empty; wait so the form can default to the first category.
  if (categories.length === 0) return null;

  return (
    <TaskForm
      categories={categories}
      today={today}
      onSubmit={(values) => {
        createTask(values);
        router.back();
      }}
    />
  );
}
