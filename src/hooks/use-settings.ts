import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { settings } from '@/db/schema';

/** Undefined only for the first moment while the live query loads. */
export function useSettings() {
  return useLiveQuery(db.select().from(settings)).data[0];
}
