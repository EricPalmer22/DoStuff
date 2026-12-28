import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { companions } from '@/db/schema';
import { moodFor, stageFor } from '@/game/companion';

import { useProgress } from './use-progress';
import { useActiveTasks, useCategories } from './use-tasks';
import { useToday } from './use-today';

export function useCompanion() {
  const today = useToday();
  const companion = useLiveQuery(db.select().from(companions).limit(1)).data[0];
  const { todayPoints, xp, level } = useProgress();
  const tasks = useActiveTasks();
  const categories = useCategories();

  const requiredCategoryIds = new Set(
    categories.filter((c) => c.kind === 'required').map((c) => c.id),
  );
  const overdueChores = tasks.filter(
    (task) =>
      task.nextDueDay !== null &&
      task.nextDueDay < today &&
      requiredCategoryIds.has(task.categoryId),
  );
  const overdueRequired = overdueChores.length;

  return {
    companion,
    canHatch: xp > 0,
    level: level.level,
    stage: stageFor(level.level),
    mood: moodFor({ todayPoints, overdueRequired }),
    overdueRequired,
    overdueChores,
  };
}
