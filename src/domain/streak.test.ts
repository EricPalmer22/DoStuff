import { addDays } from './day';
import { computeStreak } from './streak';

const START = '2026-12-01';

/** Active days given as offsets from START, e.g. [0, 1, 2]. */
function days(...offsets: number[]) {
  return new Set(offsets.map((offset) => addDays(START, offset)));
}

function range(from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

test('no activity means no streak', () => {
  expect(computeStreak(new Set(), START).current).toBe(0);
});

test('consecutive days build the streak', () => {
  const state = computeStreak(days(0, 1, 2), addDays(START, 2));

  expect(state.current).toBe(3);
  expect(state.doneToday).toBe(true);
});

test('today being unfinished does not break the streak', () => {
  const state = computeStreak(days(0, 1, 2), addDays(START, 3));

  expect(state.current).toBe(3);
  expect(state.doneToday).toBe(false);
});

test('a missed day with no freeze resets the streak', () => {
  const state = computeStreak(days(0, 1, 3), addDays(START, 3));

  expect(state.current).toBe(1);
  expect(state.longest).toBe(2);
});

test('a week of activity earns a freeze that covers a missed day', () => {
  const state = computeStreak(days(...range(0, 6), 8), addDays(START, 8));

  expect(state.current).toBe(8);
  expect(state.freezes).toBe(0);
  expect(state.frozenDays).toEqual([addDays(START, 7)]);
});

test('freezes are capped', () => {
  const state = computeStreak(days(...range(0, 27)), addDays(START, 27));

  expect(state.freezes).toBe(2);
});

test('two missed days need two freezes', () => {
  const state = computeStreak(days(...range(0, 13), 16), addDays(START, 16));

  expect(state.current).toBe(15);
  expect(state.frozenDays).toHaveLength(2);
});
