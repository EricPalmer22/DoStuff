import { z } from 'zod';
import type { ActivityInput, ProfileSnapshot } from '../../shared/social.ts';

const dayKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected yyyy-MM-dd');
const shortText = z.string().max(200);
const count = z.number().int().nonnegative();

export const displayName = z.string().trim().min(1).max(30);
export const groupName = z.string().trim().min(1).max(40);

export const snapshotSchema: z.ZodType<ProfileSnapshot> = z.object({
  day: dayKey,
  companion: z
    .object({ species: shortText, name: shortText, stage: count, mood: shortText })
    .nullable(),
  room: z.array(z.object({ itemId: shortText, x: z.number(), y: z.number() })).max(100),
  look: z.object({ wall: shortText, floor: shortText, rug: shortText }).optional(),
  clutter: count,
  streak: count,
  longestStreak: count,
  level: count,
  todayPoints: z.number().nonnegative(),
  dailyGoal: z.number().nonnegative(),
});

const activitySchema: z.ZodType<ActivityInput> = z.object({
  clientId: z.string().min(1).max(100),
  kind: z.enum(['task', 'goal', 'level', 'trophy']),
  day: dayKey,
  category: shortText.optional(),
  title: shortText.optional(),
  effort: shortText.optional(),
  level: count.optional(),
  itemId: shortText.optional(),
});

export const replaceActivitySchema = z.object({
  since: dayKey,
  activities: z.array(activitySchema).max(200),
});
