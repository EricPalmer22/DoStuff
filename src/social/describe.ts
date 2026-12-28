import type { ActivityInput, ProfileSnapshot } from '@shared/social';

import type { DayKey } from '@/domain/types';
import { catalogItem } from '@/game/catalog';
import { SPECIES, type SpeciesId } from '@/game/companion';

export function describeActivity(activity: ActivityInput): string {
  switch (activity.kind) {
    case 'task':
      return activity.title
        ? `finished “${activity.title}”`
        : `finished a ${activity.category} task`;
    case 'goal':
      return 'hit their daily goal 🎯';
    case 'level':
      return `reached level ${activity.level} ⭐`;
    case 'trophy': {
      const trophy = activity.itemId ? catalogItem(activity.itemId) : undefined;
      return trophy ? `earned the ${trophy.name} ${trophy.emoji}` : 'earned a trophy 🏆';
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
