import type { ActivityInput, ProfileSnapshot } from '@shared/social';

import { levelTitle, say } from '@/copy/say';
import { feedGoal, feedLevel, feedTask, feedTaskTitled, feedTrophy } from '@/copy/voice';
import type { DayKey } from '@/domain/types';
import { catalogItem } from '@/game/catalog';
import { SPECIES, type SpeciesId } from '@/game/companion';

/** A feed line. Each activity keeps its line, picked using its id. */
export function describeActivity(activity: ActivityInput): string {
  const seed = activity.clientId;
  switch (activity.kind) {
    case 'task':
      return activity.title
        ? say(feedTaskTitled, seed, { title: activity.title })
        : say(feedTask, seed, { category: activity.category ?? 'mystery' });
    case 'goal':
      return say(feedGoal, seed);
    case 'level':
      return say(feedLevel, seed, {
        level: activity.level ?? 0,
        title: levelTitle(activity.level ?? 0),
      });
    case 'trophy': {
      const trophy = activity.itemId ? catalogItem(activity.itemId) : undefined;
      return say(feedTrophy, seed, {
        trophy: trophy?.name ?? 'a trophy',
        emoji: trophy?.emoji ?? '🏆',
      });
    }
  }
}

export function creatureOf(snapshot: ProfileSnapshot | null): string {
  const companion = snapshot?.companion;
  if (!companion) return '🥚';
  return SPECIES[companion.species as SpeciesId]?.stages[companion.stage] ?? '🥚';
}

/** A snapshot from an earlier day says nothing about today, so today's points start at zero. */
export function pointsToday(snapshot: ProfileSnapshot | null, today: DayKey): number {
  return snapshot?.day === today ? snapshot.todayPoints : 0;
}
