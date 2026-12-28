import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createApp } from './app.ts';
import { openDb } from './db/index.ts';

const dbPath = process.env.DB_PATH ?? './data/dostuff.db';
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';

mkdirSync(dirname(dbPath), { recursive: true });
const app = createApp(openDb(dbPath));
app.listen(port, host, () => {
  console.log(`DoStuff API listening on ${host}:${port}`);
});
