import { buildActivities, type Completion } from './activity';

const completion: Completion = {
  eventId: 7,
  day: '2026-12-28',
  title: 'Clean bathroom',
  category: 'Household',
  effort: 'medium',
};

function build(overrides: Partial<Parameters<typeof buildActivities>[0]> = {}) {
  return buildActivities({
    since: '2026-12-22',
    completions: [completion],
    dailyPoints: new Map(),
    trophies: [],
    shareTitles: false,
    ...overrides,
  });
}

test('task titles are only shared when the setting is on', () => {
  expect(build()[0]).toEqual({
    clientId: 'task:7',
    kind: 'task',
    day: '2026-12-28',
    category: 'Household',
    effort: 'medium',
  });
  expect(build({ shareTitles: true })[0].title).toBe('Clean bathroom');
});

test('only activity from the since day on is included', () => {
  const old = { ...completion, eventId: 3, day: '2026-12-01' };
  expect(build({ completions: [old, completion] }).map((a) => a.clientId)).toEqual(['task:7']);
});

test('goal days, level ups and trophies become activity', () => {
  const activities = build({
    completions: [],
    // 60 + 25 bonus = 85 XP, then 50 + 25 = 75 more: level 2 is reached on the 28th.
    dailyPoints: new Map([
      ['2026-12-27', 60],
      ['2026-12-28', 50],
    ]),
    trophies: [{ itemId: 'medal30', acquiredDay: '2026-12-28' }],
  });

  expect(activities.map((a) => a.clientId)).toEqual([
    'goal:2026-12-27',
    'goal:2026-12-28',
    'level:2',
    'trophy:medal30',
  ]);
});
