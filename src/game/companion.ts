import { DAILY_GOAL_POINTS } from '@/config/balance';

export type SpeciesId = 'bird' | 'dragon' | 'plant';

export type Mood = 'thriving' | 'happy' | 'waiting' | 'mopey';

export interface Species {
  name: string;
  /** One emoji per growth stage: baby, kid, teen, adult. */
  stages: [string, string, string, string];
}

export const SPECIES: Record<SpeciesId, Species> = {
  bird: { name: 'Bird', stages: ['🐣', '🐥', '🐦', '🦅'] },
  dragon: { name: 'Dragon', stages: ['🦎', '🐊', '🐲', '🐉'] },
  plant: { name: 'Plant', stages: ['🌱', '🌿', '🪴', '🌳'] },
};

const STAGE_NAMES = ['Baby', 'Kid', 'Teen', 'Adult'];
const STAGE_START_LEVELS = [1, 4, 7, 10];

export function stageFor(level: number) {
  const index = STAGE_START_LEVELS.findLastIndex((startLevel) => level >= startLevel);
  return { index, name: STAGE_NAMES[index], nextStageLevel: STAGE_START_LEVELS[index + 1] };
}

interface DayStatus {
  todayPoints: number;
  overdueRequired: number;
}

export function moodFor({ todayPoints, overdueRequired }: DayStatus): Mood {
  if (todayPoints >= DAILY_GOAL_POINTS) return 'thriving';
  if (overdueRequired > 0) return 'mopey';
  if (todayPoints > 0) return 'happy';
  return 'waiting';
}
