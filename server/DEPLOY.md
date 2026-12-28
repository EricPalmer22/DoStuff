# Deploying to Lightsail

The API runs on the same server as KandiMaker and DiaCalc, set up the same way:

```
https://dostuff.kandimaker.com  ->  nginx  ->  127.0.0.1:8092  (src/index.ts, kept running by pm2)
```

It gets its own subdomain because DiaCalc already answers on the bare IP, and because the phone app
needs HTTPS: release builds of Android apps refuse plain HTTP.

`npm run deploy` (from `server/`) runs the tests and typecheck, pushes `main` to GitHub, then has the
server pull, install and restart. The server only gets what is committed. It connects with the
`setback` alias from `~/.ssh/config`.

## One-time setup

### 1. Put the code on GitHub (laptop)

Create an empty **public** repo named `DoStuff` at <https://github.com/new>, with no README. Then:

```bash
cd ~/DoStuff
git config user.email "$(git -C ~/Repos/KandiMaker config user.email)"
git remote add origin git@github-personal:EricPalmer22/DoStuff.git
git push -u origin main
```

### 2. Point the subdomain at the server

In the DNS for `kandimaker.com`, create an **A** record for `dostuff` with the value `54.204.1.248`.
Check it with `dig +short dostuff.kandimaker.com`.

### 3. Start the API (server)

```bash
ssh setback
```

Check the server first:

```bash
node -v                      # needs 22.18 or later, which runs TypeScript directly
sudo ss -tlnp | grep 8092    # should print nothing
```

If node is older, `nvm install 22 && nvm alias default 22` gets the latest 22 (KandiMaker and DiaCalc
run on it too), then `pm2 update` so pm2 uses it. If 8092 is taken, change it in
`ecosystem.config.cjs` and `deploy/nginx-dostuff.conf`, then commit and push.

```bash
git clone https://github.com/EricPalmer22/DoStuff.git ~/DoStuff
~/DoStuff/server/scripts/server-update.sh
```

It should end with `DoStuff API is serving on port 8092`. If installing `better-sqlite3` fails, run
`sudo apt install -y build-essential python3` and try again.

### 4. Add the nginx site and HTTPS (server)

```bash
sudo cp ~/DoStuff/server/deploy/nginx-dostuff.conf /etc/nginx/sites-available/dostuff
sudo ln -s /etc/nginx/sites-available/dostuff /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d dostuff.kandimaker.com
curl https://dostuff.kandimaker.com/health     # {"ok":true}
```

Certbot edits `/etc/nginx/sites-available/dostuff`. Make later changes there, because copying the repo
file over it would remove HTTPS.

### 5. Check it restarts after a reboot (server)

```bash
systemctl is-enabled pm2-ubuntu
```

If that doesn't print `enabled`, run `pm2 startup systemd`, run the `sudo` command it prints, then run
`pm2 save`.

### 6. Nightly backups (server)

`sudo apt install -y sqlite3`, then `crontab -e` and add this line. It keeps 14 days:

```cron
0 3 * * * cd ~/DoStuff/server && mkdir -p backups && sqlite3 data/dostuff.db ".backup backups/dostuff-$(date +\%F).db" && find backups -name '*.db' -mtime +14 -delete
```

To restore: `pm2 stop dostuff-api`, copy a backup over `data/dostuff.db` (and delete any
`data/dostuff.db-wal` and `-shm` files), then `pm2 start dostuff-api`.

## Every deploy after that

Commit to `main`, then from `server/`:

```bash
npm run deploy
```

App changes don't go through this. They ship with `eas update` (see the main README).

## Invite links

The server also serves `https://dostuff.kandimaker.com/join/CODE` and `/.well-known/assetlinks.json`, so that Android opens invite links in the app. If they're not installed it shows a page with the code instead. `assetlinks.json` lists the SHA-256 of the app's signing certificate (`src/routes/links.ts`). If that certificate ever changes, update the value there, then deploy. To check that Android verified the link on a phone, run `adb shell pm get-app-links com.dostuff.app`.

## When something goes wrong (server)

```bash
pm2 status
pm2 logs dostuff-api
sudo tail /var/log/nginx/dostuff.error.log
```

To undo a bad release, run `git revert <sha>` on your laptop and deploy again.
