#!/usr/bin/env bash
#
# Local build for nxtsmarthome.com.au (Cloudflare Pages static export).
# Production deploys happen automatically on push to main via the Pages Git integration.
#
#   ./deploy.sh            build from the working tree (output → out/)
#   ./deploy.sh --install  npm ci first (after package.json / package-lock.json changed)
#   ./deploy.sh --preview  start wrangler pages dev on out/ after a successful build
#
# The build also runs prebuild (search index, _redirects, _headers, nav, authors),
# then next build (output: 'export'), then r2-media rewrite + verify.
# A failed verify aborts with a non-zero exit code, same as Pages does.
set -euo pipefail
cd "$(dirname "$0")"

INSTALL=0; PREVIEW=0
for a in "$@"; do
  case "$a" in
    --install) INSTALL=1 ;;
    --preview) PREVIEW=1 ;;
    *) echo "unknown flag: $a" >&2; exit 2 ;;
  esac
done

export PATH=/usr/local/lib/nodejs/current/bin:$PATH
export NODE_OPTIONS=--max-old-space-size=2048

[ "$INSTALL" = 1 ] && npm ci --no-audit --no-fund

npm run build:cloudflare

echo "built: $(find out -name '*.html' | wc -l | tr -d ' ') HTML pages → out/"

if [ "$PREVIEW" = 1 ]; then
  npx wrangler pages dev out --port 8788
fi
