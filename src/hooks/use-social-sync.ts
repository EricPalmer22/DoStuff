import { and, eq, gte } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import type { ProfileSnapshot } from '@shared/social';

import { DAILY_GOAL_POINTS } from '@/config/balance';
import { ACTIVITY_DAYS } from '@/config/social';
import { db } from '@/db/client';
import { categories, taskEvents, tasks } from '@/db/schema';
import { addDays } from '@/domain/day';
import { buildActivities } from '@/social/activity';
import { api } from '@/services/api';

import { useAccount } from './use-account';
import { useCompanion } from './use-companion';
import { useHomeItems } from './use-inventory';
import { useProgress } from './use-progress';
import { useRoomLook, useSettings } from './use-settings';
import { useToday } from './use-today';

/**
 * Publishes what friends can see (the profile snapshot and recent activity) whenever it changes
 * and each time the app comes to the front, which also retries anything that failed offline.
 */
export function useSocialSync() {
  const today = useToday();
  const since = addDays(today, -ACTIVITY_DAYS);
  const { account } = useAccount();
  const settings = useSettings();
  const { loaded, dailyPoints, todayPoints, streak, level } = useProgress();
  const { companion, stage, mood, overdueChores } = useCompanion();
  const homeItems = useHomeItems();
  const look = useRoomLook();
  const completions = useLiveQuery(
    db
      .select({
        eventId: taskEvents.id,
        day: taskEvents.day,
        effort: taskEvents.effort,
        title: tasks.title,
        category: categories.name,
      })
      .from(taskEvents)
      .innerJoin(tasks, eq(taskEvents.taskId, tasks.id))
      .innerJoin(categories, eq(tasks.categoryId, categories.id))
      .where(and(eq(taskEvents.type, 'complete'), gte(taskEvents.day, since))),
    [since],
  ).data;
  const [foregrounded, setForegrounded] = useState(0);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setForegrounded((count) => count + 1);
    });
    return () => subscription.remove();
  }, []);

  const snapshot: ProfileSnapshot = {
    day: today,
    companion: companion && {
      species: companion.species,
      name: companion.name,
      stage: stage.index,
      mood,
    },
    room: homeItems
      .filter((item) => item.x !== null && item.y !== null)
      .map((item) => ({ itemId: item.itemId, x: item.x ?? 0, y: item.y ?? 0 })),
    look,
    clutter: overdueChores.length,
    streak: streak.current,
    longestStreak: streak.longest,
    level: level.level,
    todayPoints,
    dailyGoal: DAILY_GOAL_POINTS,
  };
  const activities = buildActivities({
    since,
    completions,
    dailyPoints,
    trophies: homeItems.filter((item) => item.source === 'trophy'),
    shareTitles: settings?.shareTaskTitles ?? false,
  });

  // Compare by content, so publishing only happens when what friends see actually changes.
  const payload = JSON.stringify({ snapshot, activities });
  const userId = account?.userId;
  const ready = loaded && settings !== undefined;
  useEffect(() => {
    if (!userId || !ready) return;
    const { snapshot, activities } = JSON.parse(payload);
    Promise.all([api.putSnapshot(snapshot), api.putActivity(since, activities)]).catch((error) =>
      console.info('Social sync failed:', error.message),
    );
  }, [userId, ready, payload, since, foregrounded]);
}
