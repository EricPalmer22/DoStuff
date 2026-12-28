import type { Effort, IntervalUnit } from '@/domain/types';

export interface StarterTask {
  title: string;
  category: string;
  effort: Effort;
  every: number;
  unit: IntervalUnit;
}

/** Suggestions offered during onboarding. Each repeats a set time after it's done. */
export const STARTER_TASKS: StarterTask[] = [
  { title: 'Take out the trash', category: 'Household', effort: 'small', every: 1, unit: 'week' },
  { title: 'Vacuum', category: 'Household', effort: 'medium', every: 1, unit: 'week' },
  { title: 'Wash bedding', category: 'Household', effort: 'medium', every: 2, unit: 'week' },
  { title: 'Clean the bathroom', category: 'Household', effort: 'large', every: 2, unit: 'week' },
  { title: 'Water the plants', category: 'Household', effort: 'trivial', every: 3, unit: 'day' },
  { title: 'Change water filter', category: 'Household', effort: 'small', every: 3, unit: 'month' },
  { title: 'Go for a walk', category: 'Exercise', effort: 'small', every: 1, unit: 'day' },
  { title: 'Work out', category: 'Exercise', effort: 'medium', every: 2, unit: 'day' },
  { title: 'Read for 20 minutes', category: 'Hobby', effort: 'small', every: 1, unit: 'day' },
  { title: 'Work on a hobby project', category: 'Hobby', effort: 'large', every: 1, unit: 'week' },
];
