import { stageNames } from '@/copy/voice';

import { moodFor, stageFor } from './companion';

test('stageFor grows at levels 4, 7 and 10', () => {
  expect(stageFor(1)).toEqual({ index: 0, name: stageNames[0], nextStageLevel: 4 });
  expect(stageFor(4).index).toBe(1);
  expect(stageFor(9).index).toBe(2);
  expect(stageFor(15)).toEqual({ index: 3, name: stageNames[3], nextStageLevel: undefined });
});

describe('moodFor', () => {
  test('hitting the daily goal is thriving, even with overdue chores', () => {
    expect(moodFor({ todayPoints: 50, overdueRequired: 2 })).toBe('thriving');
  });

  test('overdue required chores make it mopey', () => {
    expect(moodFor({ todayPoints: 10, overdueRequired: 1 })).toBe('mopey');
  });

  test('some progress is happy, none is waiting', () => {
    expect(moodFor({ todayPoints: 10, overdueRequired: 0 })).toBe('happy');
    expect(moodFor({ todayPoints: 0, overdueRequired: 0 })).toBe('waiting');
  });
});
