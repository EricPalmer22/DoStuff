const CLUTTER_EMOJI = ['🧦', '📦', '🍽️', '👕', '🗑️', '📰', '🥡', '🍾', '🪰', '🧻'];

export interface Clutter {
  taskId: number;
  emoji: string;
  x: number;
  y: number;
}

/** Places one piece of clutter per overdue chore. Positions stay put between renders. */
export function clutterFor(taskIds: number[]): Clutter[] {
  return taskIds.map((taskId) => ({
    taskId,
    emoji: CLUTTER_EMOJI[taskId % CLUTTER_EMOJI.length],
    x: 0.1 + pseudoRandom(taskId, 1) * 0.8,
    y: 0.65 + pseudoRandom(taskId, 2) * 0.25,
  }));
}

function pseudoRandom(seed: number, salt: number): number {
  const value = Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
}
