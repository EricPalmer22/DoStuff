import { fill } from '@/copy/say';
import {
  choreBodies,
  choreTitles,
  eveningBodies,
  morningTitles,
  nothingDoneTitles,
  streakAtRiskTitles,
} from '@/copy/voice';

import { planReminders, type ReminderSettings } from './reminders';
import type { Recurrence } from './types';

const ONCE: Recurrence = { type: 'once' };

/** Every way a voice line can come out with these values. */
const anyOf = (lines: string[], values: Record<string, string | number> = {}) =>
  lines.map((line) => fill(line, values));

const TODAY = '2026-12-28';
const BOTH_ON: ReminderSettings = {
  morningReminder: true,
  morningMinutes: 8 * 60,
  eveningReminder: true,
  eveningMinutes: 20 * 60,
  choreReminders: false,
};

function plan(overrides: Partial<Parameters<typeof planReminders>[0]> = {}) {
  return planReminders({
    settings: BOTH_ON,
    tasks: [],
    today: TODAY,
    now: new Date(2026, 11, 28, 6, 0),
    doneToday: false,
    streak: 3,
    companionName: 'Pip',
    ...overrides,
  });
}

test('morning reminders list what is due, including overdue tasks', () => {
  const reminders = plan({
    tasks: [
      { title: 'Trash', nextDueDay: TODAY, recurrence: ONCE },
      { title: 'Dishes', nextDueDay: '2026-12-20', recurrence: ONCE },
      { title: 'Filter', nextDueDay: '2027-03-01', recurrence: ONCE },
    ],
  });
  const morning = reminders[0];

  expect(new Date(morning.time)).toEqual(new Date(2026, 11, 28, 8, 0));
  expect(anyOf(morningTitles, { count: 2, tasks: 'tasks' })).toContain(morning.title);
  expect(morning.body).toBe('Trash, Dishes');
});

test('morning reminders are skipped on days with nothing due', () => {
  const reminders = plan({ settings: { ...BOTH_ON, eveningReminder: false } });

  expect(reminders).toEqual([]);
});

test('long lists are shortened', () => {
  const tasks = ['A', 'B', 'C', 'D', 'E'].map((title) => ({
    title,
    nextDueDay: TODAY,
    recurrence: ONCE,
  }));

  expect(plan({ tasks })[0].body).toBe('A, B, C and 2 more');
});

test("evening reminders warn about today's streak and plan the next week", () => {
  const evenings = plan({ settings: { ...BOTH_ON, morningReminder: false } });

  expect(evenings).toHaveLength(7);
  expect(anyOf(streakAtRiskTitles, { days: 3 })).toContain(evenings[0].title);
  expect(anyOf(eveningBodies, { name: 'Pip' })).toContain(evenings[0].body);
  expect(anyOf(nothingDoneTitles)).toContain(evenings[1].title);
});

test("no evening reminder today once something is done, or after today's time has passed", () => {
  const onlyEvening = { ...BOTH_ON, morningReminder: false };

  expect(plan({ settings: onlyEvening, doneToday: true })).toHaveLength(6);
  expect(plan({ settings: onlyEvening, now: new Date(2026, 11, 28, 21, 0) })).toHaveLength(6);
});

test('chore reminders call out long-interval chores on the day they come due', () => {
  const filter: Recurrence = { type: 'afterCompletion', every: 3, unit: 'month' };
  const bedding: Recurrence = { type: 'fixedSchedule', every: 2, unit: 'week', anchorDay: TODAY };
  const trash: Recurrence = { type: 'fixedSchedule', every: 1, unit: 'week', anchorDay: TODAY };
  const reminders = plan({
    settings: { ...BOTH_ON, morningReminder: false, eveningReminder: false, choreReminders: true },
    tasks: [
      { title: 'Water filter', nextDueDay: '2026-12-30', recurrence: filter },
      { title: 'Bedding', nextDueDay: TODAY, recurrence: bedding },
      { title: 'Trash', nextDueDay: TODAY, recurrence: trash },
      { title: 'Old chore', nextDueDay: '2026-12-01', recurrence: filter },
    ],
  });

  expect(reminders).toHaveLength(2);
  expect(anyOf(choreTitles, { task: 'Bedding' })).toContain(reminders[0].title);
  expect(anyOf(choreTitles, { task: 'Water filter' })).toContain(reminders[1].title);
  expect(new Date(reminders[1].time)).toEqual(new Date(2026, 11, 30, 8, 0));
  expect(anyOf(choreBodies, { schedule: 'Every 3 months after done' })).toContain(
    reminders[1].body,
  );
});
