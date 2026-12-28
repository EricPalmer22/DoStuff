#!/usr/bin/env bash
# Runs on the server: pull main, install, restart under pm2, check it answers.
set -euo pipefail

cd "$(dirname "$0")/.."

# Deploys use a non-interactive shell, where Ubuntu's ~/.bashrc never loads nvm.
if ! command -v node >/dev/null && [ -s "$HOME/.nvm/nvm.sh" ]; then
  set +eu
  . "$HOME/.nvm/nvm.sh"
  set -eu
fi

git fetch origin
git reset --hard origin/main

# No build step: Node runs the TypeScript directly, so only runtime packages are needed.
npm ci --omit=dev --no-audit --no-fund

mkdir -p logs data
pm2 startOrReload ecosystem.config.cjs --update-env
pm2 save

port=$(node -p "require('./ecosystem.config.cjs').apps[0].env.PORT")
for _ in {1..10}; do
  sleep 1
  if curl -fsS "http://127.0.0.1:$port/health" 2>/dev/null | grep -q '"ok":true'; then
    echo "DoStuff API is serving on port $port"
    exit 0
  fi
done

echo "DoStuff API did not answer on port $port. Recent logs:" >&2
pm2 logs dostuff-api --lines 40 --nostream >&2
exit 1
