import { eq } from 'drizzle-orm';

import { db } from './client';
import { account, type Account } from './schema';

export function getAccount(): Account | undefined {
  return db.select().from(account).get();
}

export function saveAccount(values: Omit<Account, 'id'>) {
  db.insert(account)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: account.id, set: values })
    .run();
}

export function updateAccount(values: Partial<Omit<Account, 'id'>>) {
  db.update(account).set(values).where(eq(account.id, 1)).run();
}

export function signOut() {
  db.delete(account).run();
}
