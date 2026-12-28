import { db } from './client';
import { settings, type Settings } from './schema';

export function updateSettings(values: Partial<Omit<Settings, 'id'>>) {
  db.update(settings).set(values).run();
}
