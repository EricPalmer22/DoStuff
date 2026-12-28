import { getDocumentAsync } from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

import type { DayKey } from '@/domain/types';

/** Writes the backup to a file and opens the share sheet to save or send it. */
export async function shareBackupFile(json: string, today: DayKey) {
  const file = new File(Paths.cache, `dostuff-backup-${today}.json`);
  file.create({ overwrite: true });
  await file.write(json);
  await shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Save your backup' });
}

/** Lets the user pick a backup file. Returns its text, or null if they cancel. */
export async function pickBackupFile(): Promise<string | null> {
  const result = await getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  if (result.canceled) return null;
  return new File(result.assets[0].uri).text();
}
