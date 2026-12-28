import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { account } from '@/db/schema';

export function useAccount() {
  const { data, updatedAt } = useLiveQuery(db.select().from(account));
  return { account: data[0], loaded: updatedAt !== undefined };
}
