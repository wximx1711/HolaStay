#!/usr/bin/env sh
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
if [ -f "$ROOT/scripts/DEPLOYMENT_BLOCKED" ]; then
  echo 'Combined deployment blocked: local product workflows and acceptance checks are incomplete.' >&2
  exit 1
fi
if [ -f "$ROOT/frontend/src/data/initialRooms.ts" ]; then
  echo 'Combined deployment blocked: legacy frontend still bundles sample contacts and client-side admin. Complete Phase 5 first.' >&2
  exit 1
fi
cd "$ROOT/frontend"
npm ci
npm run build
mkdir -p "$ROOT/backend/src/main/resources/static"
cp -R dist/. "$ROOT/backend/src/main/resources/static/"
cd "$ROOT/backend"
./mvnw -B package
