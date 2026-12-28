import { seededRandom } from '@/domain/random';

import { levelTitles } from './voice';

type Values = Record<string, string | number>;

/** One line from a list. The same seed and list always give the same line. */
export function pick(lines: readonly string[], seed: string): string {
  // The first line joins the seed so that different lists don't all land on the same position.
  const index = Math.floor(seededRandom(`${seed}:${lines[0]}`)() * lines.length);
  return lines[index];
}

/** Replaces each {placeholder} in a line with its value. */
export function fill(line: string, values: Values): string {
  return line.replace(/\{(\w+)\}/g, (placeholder, key: string) =>
    key in values ? String(values[key]) : placeholder,
  );
}

/** A line picked from a list, with its placeholders filled. */
export function say(lines: readonly string[], seed: string, values: Values = {}): string {
  return fill(pick(lines, seed), values);
}

export function levelTitle(level: number): string {
  return levelTitles.findLast(([fromLevel]) => level >= fromLevel)?.[1] ?? '';
}
