import { db } from './client';
import { categories, companions, inventory, settings, taskEvents, tasks } from './schema';

const BACKUP_VERSION = 1;

interface Backup {
  version: number;
  exportedAt: string;
  categories: (typeof categories.$inferSelect)[];
  tasks: (typeof tasks.$inferSelect)[];
  taskEvents: (typeof taskEvents.$inferSelect)[];
  companions: (typeof companions.$inferSelect)[];
  inventory: (typeof inventory.$inferSelect)[];
  settings: (typeof settings.$inferSelect)[];
}

export function exportBackup(): string {
  const backup: Backup = {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    categories: db.select().from(categories).all(),
    tasks: db.select().from(tasks).all(),
    taskEvents: db.select().from(taskEvents).all(),
    companions: db.select().from(companions).all(),
    inventory: db.select().from(inventory).all(),
    settings: db.select().from(settings).all(),
  };
  return JSON.stringify(backup, null, 2);
}

/** Replaces all app data with the backup. Throws without changing anything if it isn't valid. */
export function importBackup(json: string) {
  const backup = parseBackup(json);

  db.transaction((tx) => {
    // Children before parents, because of foreign keys.
    tx.delete(taskEvents).run();
    tx.delete(tasks).run();
    tx.delete(categories).run();
    tx.delete(companions).run();
    tx.delete(inventory).run();
    tx.delete(settings).run();

    insertAll(tx, categories, backup.categories);
    insertAll(
      tx,
      tasks,
      backup.tasks.map((task) => ({ ...task, createdAt: new Date(task.createdAt) })),
    );
    insertAll(
      tx,
      taskEvents,
      backup.taskEvents.map((event) => ({ ...event, createdAt: new Date(event.createdAt) })),
    );
    insertAll(tx, companions, backup.companions);
    insertAll(tx, inventory, backup.inventory);
    insertAll(
      tx,
      settings,
      backup.settings.map((row) => ({ ...row, onboarded: true })),
    );
  });
}

function parseBackup(json: string): Backup {
  const backup = JSON.parse(json);
  const tables = ['categories', 'tasks', 'taskEvents', 'companions', 'inventory', 'settings'];

  if (backup?.version !== BACKUP_VERSION || !tables.every((t) => Array.isArray(backup[t]))) {
    throw new Error('This file is not a DoStuff backup.');
  }
  return backup;
}

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

function insertAll<TTable extends Parameters<Transaction['insert']>[0]>(
  tx: Transaction,
  table: TTable,
  rows: TTable['$inferInsert'][],
) {
  // SQLite rejects an insert with no rows.
  if (rows.length > 0) tx.insert(table).values(rows).run();
}
