#!/usr/bin/env bash

# a single file to install all stuff and open for you


set -euo pipefail
cd "$(dirname "$0")"

bold() { printf '\n\033[1m%s\033[0m\n' "$*"; }
fail() { printf '\n\033[31m%s\033[0m\n' "$*" >&2; exit 1; }

# 1. node 24+
bold "Checking Node.js"
if ! command -v node >/dev/null 2>&1; then
  fail "Node.js is not installed. Install Node 24 from https://nodejs.org (or: brew install node@24), then run this again."
fi

node_major=$(node -p 'process.versions.node.split(".")[0]')
if [ "$node_major" -lt 24 ]; then
  fail "Node $(node -v) is too old; this app needs Node 24+. Install it from https://nodejs.org (or: brew install node@24)."
fi

echo "Node $(node -v)"

# 2. docker for supabase
bold "Checking Docker"
if ! command -v docker >/dev/null 2>&1; then
  fail "Docker is not installed. Install Docker Desktop (https://www.docker.com/products/docker-desktop/), open it once, then run this again."
fi

if ! docker info >/dev/null 2>&1; then
  if [ "$(uname)" = "Darwin" ]; then
    echo "Docker is not running; starting it..."
    open -a OrbStack 2>/dev/null || open -a Docker 2>/dev/null || true
  fi

  printf "Waiting for Docker"

  for _ in $(seq 1 60); do
    docker info >/dev/null 2>&1 && break
    printf "."
    sleep 2
  done

  echo
  docker info >/dev/null 2>&1 || fail "Docker did not start. Open Docker Desktop yourself, wait until it says it's running, then run this again."
fi

echo "Docker is running"

# 3. npm dependencies
bold "Installing dependencies"

if [ ! -d node_modules ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  npm ci
else
  echo "Already up to date"
fi

# 4. run local supabase
bold "Starting the local database (can take a while btw)"

npx supabase start

bold "Applying database updates"
npx supabase migration up --local

# 5. setup dotenv
bold "Writing .env.local"

status=$(npx supabase status -o env 2>/dev/null)

get() {
  printf '%s\n' "$status" |\
  sed -n "s/^$1=\"\{0,1\}\([^\"]*\)\"\{0,1\}$/\1/p" |\
  head -n 1;
}

api_url=$(get API_URL)
key=$(get PUBLISHABLE_KEY)

[ -n "$key" ] || key=$(get ANON_KEY)
[ -n "$api_url" ] && [ -n "$key" ] || fail "Could not read the Supabase URL/key from 'supabase status'."

printf 'VITE_SUPABASE_URL=%s\nVITE_SUPABASE_PUBLISHABLE_KEY=%s\n' "$api_url" "$key" > .env.local
echo "Done"

# 6. actually run now
bold "Starting the app at http://localhost:5173"

echo "Demo login: jane@example.com / Password1!"
echo "Press Ctrl+C to stop the app. To stop the database too: npm run db:stop"
exec npm run dev -- --open
