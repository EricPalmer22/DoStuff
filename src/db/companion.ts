import type { DayKey } from '@/domain/types';
import type { SpeciesId } from '@/game/companion';

import { db } from './client';
import { companions } from './schema';

export function hatchCompanion(species: SpeciesId, name: string, day: DayKey) {
  db.insert(companions).values({ species, name, hatchedDay: day }).run();
}
