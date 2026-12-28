import { planReminders, type ReminderSettings } from './reminders';

const TODAY = '2026-12-28';
const BOTH_ON: ReminderSettings = {
  morningReminder: true,
  morningMinutes: 8 * 60,
  eveningReminder: true,
  eveningMinutes: 20 * 60,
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
      { title: 'Trash', nextDueDay: TODAY },
      { title: 'Dishes', nextDueDay: '2026-12-20' },
      { title: 'Filter', nextDueDay: '2027-03-01' },
    ],
  });
  const morning = reminders[0];

  expect(new Date(morning.time)).toEqual(new Date(2026, 11, 28, 8, 0));
  expect(morning.title).toBe("2 tasks on today's plan");
  expect(morning.body).toBe('Trash, Dishes');
});

test('morning reminders are skipped on days with nothing due', () => {
  const reminders = plan({ settings: { ...BOTH_ON, eveningReminder: false } });

  expect(reminders).toEqual([]);
});

test('long lists are shortened', () => {
  const tasks = ['A', 'B', 'C', 'D', 'E'].map((title) => ({ title, nextDueDay: TODAY }));

  expect(plan({ tasks })[0].body).toBe('A, B, C and 2 more');
});

test("evening reminders warn about today's streak and plan the next week", () => {
  const evenings = plan({ settings: { ...BOTH_ON, morningReminder: false } });

  expect(evenings).toHaveLength(7);
  expect(evenings[0].title).toBe('Your 3-day streak is at risk 🔥');
  expect(evenings[0].body).toBe('Pip is waiting. One task keeps the streak alive.');
  expect(evenings[1].title).toBe('Nothing done yet today');
});

test("no evening reminder today once something is done, or after today's time has passed", () => {
  const onlyEvening = { ...BOTH_ON, morningReminder: false };

  expect(plan({ settings: onlyEvening, doneToday: true })).toHaveLength(6);
  expect(plan({ settings: onlyEvening, now: new Date(2026, 11, 28, 21, 0) })).toHaveLength(6);
});
