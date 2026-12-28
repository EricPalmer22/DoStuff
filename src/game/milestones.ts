import { DAILY_GOAL_POINTS } from '@/config/balance';

import { stageFor } from './companion';

export interface ProgressSnapshot {
  xp: number;
  level: number;
  todayPoints: number;
  streak: number;
  doneToday: boolean;
}

export type MilestoneKind = 'xp' | 'streak' | 'goal' | 'level' | 'grew';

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

  if (after.xp > before.xp) {
    milestones.push({ kind: 'xp', message: `+${after.xp - before.xp} XP` });
  }
  if (after.doneToday && !before.doneToday && after.streak > 0) {
    milestones.push({ kind: 'streak', message: `🔥 ${after.streak}-day streak!` });
  }
  if (after.todayPoints >= DAILY_GOAL_POINTS && before.todayPoints < DAILY_GOAL_POINTS) {
    milestones.push({ kind: 'goal', message: 'Daily goal hit! 🎁 Your gift is ready' });
  }
  if (after.level > before.level) {
    milestones.push({ kind: 'level', message: `Level ${after.level}! 🎉` });
    const stage = stageFor(after.level);
    if (companionName && stage.index > stageFor(before.level).index) {
      milestones.push({ kind: 'grew', message: `${companionName} grew into a ${stage.name}!` });
    }
  }
  return milestones;
}

/** The single vibration for a set of milestones: the biggest one wins. */
export function vibrationFor(milestones: Milestone[], setting: VibrationSetting): Vibration {
  const kinds = new Set(milestones.map((milestone) => milestone.kind));

  if (setting === 'off') return 'none';
  if (kinds.has('level') || kinds.has('grew')) return 'big';
  if (kinds.has('goal') || kinds.has('streak')) return 'celebrate';
  if (kinds.has('xp') && setting === 'all') return 'tap';
  return 'none';
}
