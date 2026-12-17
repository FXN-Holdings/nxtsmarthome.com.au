#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
[ -x scripts/r2/node_modules/.bin/wrangler ] || npm ci --prefix scripts/r2 --no-audit --no-fund
npm run media:upload -- --deploy
