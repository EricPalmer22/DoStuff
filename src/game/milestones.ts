import { DAILY_GOAL_POINTS } from '@/config/balance';
import { levelTitle, say } from '@/copy/say';
import {
  dailyGoalToasts,
  grewToasts,
  levelUpToasts,
  streakToasts,
  trophyToasts,
  weeklyTargetToasts,
} from '@/copy/voice';

import { TROPHIES } from './catalog';
import { stageFor } from './companion';

export interface ProgressSnapshot {
  xp: number;
  level: number;
  todayPoints: number;
  streak: number;
  longestStreak: number;
  doneToday: boolean;
  /** Weekly "times a week" targets met so far. */
  targetsHit: number;
}

export type MilestoneKind = 'xp' | 'streak' | 'goal' | 'target' | 'trophy' | 'level' | 'grew';

export interface Milestone {
  kind: MilestoneKind;
  message: string;
}

export type VibrationSetting = 'all' | 'milestones' | 'off';

export type Vibration = 'none' | 'tap' | 'celebrate' | 'big';

/** Milestones to celebrate when progress moves from before to after. Only gains count. */
export function milestonesBetween(
  before: ProgressSnapshot,
  after: ProgressSnapshot,
  companionName: string | undefined,
): Milestone[] {
  const milestones: Milestone[] = [];
  // Each new XP total picks fresh lines, so the same celebration reads differently next time.
  const seed = String(after.xp);

  if (after.xp > before.xp) {
    milestones.push({ kind: 'xp', message: `+${after.xp - before.xp} XP` });
  }
  if (after.doneToday && !before.doneToday && after.streak > 0) {
    milestones.push({
      kind: 'streak',
      message: say(streakToasts, seed, { days: after.streak }),
    });
  }
  if (after.targetsHit > before.targetsHit) {
    milestones.push({ kind: 'target', message: say(weeklyTargetToasts, seed) });
  }
  for (const trophy of TROPHIES) {
    const days = trophy.trophyStreak ?? 0;
    if (before.longestStreak < days && after.longestStreak >= days) {
      milestones.push({
        kind: 'trophy',
        message: say(trophyToasts, seed, { emoji: trophy.emoji, trophy: trophy.name }),
      });
    }
  }
  if (after.todayPoints >= DAILY_GOAL_POINTS && before.todayPoints < DAILY_GOAL_POINTS) {
    milestones.push({ kind: 'goal', message: say(dailyGoalToasts, seed) });
  }
  if (after.level > before.level) {
    milestones.push({
      kind: 'level',
      message: say(levelUpToasts, seed, { level: after.level, title: levelTitle(after.level) }),
    });
    const stage = stageFor(after.level);
    if (companionName && stage.index > stageFor(before.level).index) {
      milestones.push({
        kind: 'grew',
        message: say(grewToasts, seed, { name: companionName, stage: stage.name }),
      });
    }
  }
  return milestones;
}

/** The single vibration for a set of milestones: the biggest one wins. */
export function vibrationFor(milestones: Milestone[], setting: VibrationSetting): Vibration {
  const kinds = new Set(milestones.map((milestone) => milestone.kind));

  if (setting === 'off') return 'none';
  if (kinds.has('level') || kinds.has('grew') || kinds.has('trophy')) return 'big';
  if (kinds.has('goal') || kinds.has('streak') || kinds.has('target')) return 'celebrate';
  if (kinds.has('xp') && setting === 'all') return 'tap';
  return 'none';
}
