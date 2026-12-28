# DoStuff social API

The backend for friend groups. Every endpoint and type is defined in `../shared/social.ts`.

Node 24 runs the TypeScript directly (no build step). Data lives in one SQLite file
(`DB_PATH`, default `./data/dostuff.db`); migrations run automatically at startup.

## Development

```sh
npm install
npm run dev        # http://localhost:3000, restarts on change
npm test
npm run typecheck
```

After changing `src/db/schema.ts`, run `npm run db:generate` and commit the new migration.

The app talks to `https://dostuff.kandimaker.com` (see `src/config/social.ts` in the app). For local
testing, point it at `http://<your-laptop-ip>:3000`; development builds allow plain HTTP.

Deploying works like KandiMaker and DiaCalc (pm2 behind nginx): see [DEPLOY.md](DEPLOY.md).
